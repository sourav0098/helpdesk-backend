import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import mongoose from "mongoose";

import User from "../models/User.js";
import Session from "../models/Session.js";
import convertToMs from "../utils/convertToMs.js";

// Handle user login
export const loginService = async (email, password) => {
  // Find user by email
  const user = await User.findOne({ email });

  // Check if no user exists
  if (!user) {
    return {
      status: 401,
      message: "Invalid email or password",
    };
  }

  // Check if account is inactive
  if (!user.isActive) {
    return {
      status: 403,
      message: "Your account has been deactivated",
    };
  }

  // Compare entered password with stored password hash
  const isPasswordValid = await bcrypt.compare(password, user.password);

  // If password is not valid
  if (!isPasswordValid) {
    return {
      status: 401,
      message: "Invalid email or password",
    };
  }

  // If authentication succeds
  // Create a unique ID for this login session
  const sessionId = new mongoose.Types.ObjectId();

// Generate a CSRF token using the session ID and secret key
// This allows us to regenerate the same token later without storing the original
  const csrfToken = crypto
    .createHmac("sha256", process.env.CSRF_SECRET)
    .update(sessionId.toString())
    .digest("hex");

  // Store only the hashed CSRF token in the database
  const csrfTokenHash = crypto
    .createHash("sha256")
    .update(csrfToken)
    .digest("hex");

  // Generate access token (short-lived)
  const accessToken = jwt.sign(
    {
      id: user._id,
      sessionId: sessionId.toString(),
    },
    process.env.JWT_SECRET_KEY,
    {
      expiresIn: process.env.JWT_ACCESS_EXPIRES,
    },
  );

  // Generate refresh token (long-lived)
  const refreshToken = jwt.sign(
    {
      id: user._id,
      sessionId: sessionId.toString(),
    },
    process.env.JWT_REFRESH_KEY,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES,
    },
  );

  // Hash refresh token before storing it in the database
  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  // Create a new login session in MongoDB
  await Session.create({
    _id: sessionId,
    user: user._id,
    refreshTokenHash,
    csrfTokenHash,

    // Calculate session expiry date based on refresh token
    expiresAt: new Date(
      Date.now() + convertToMs(process.env.JWT_REFRESH_EXPIRES),
    ),
  });

  // Return tokens and user details
  return {
    status: 200,
    message: "Login successful",
    token: accessToken,
    refreshToken,
    csrfToken,
    user: {
      id: user._id,
      fname: user.fname,
      lname: user.lname,
      email: user.email,
      role: user.role,
    },
  };
};

// Handle refresh token process
export const refreshTokenService = async (refreshToken) => {
  let decoded;
  
  // Verify the refresh token
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_KEY);
  } catch (error) {
    // Invalid or expired refresh token
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return {
        status: 401,
        message: "Invalid or expired refresh token",
      };
    }

    throw error; 
  }

  // Find the session using its unique ID
  const session = await Session.findById(decoded.sessionId);

  // Check if no session exisit or session does not belong to same user
  if (!session || session.user.toString() !== decoded.id) {
    return {
      status: 401,
      message: "Invalid session",
    };
  }

  // Check if the session is revoked or expired
  if (session.revokedAt || session.expiresAt <= new Date()) {
    return {
      status: 401,
      message: "Session expired or revoked",
    };
  }

  // Hash the incoming refresh token to compare with hash stored in db
  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  // Check if the incoming token does not matches the stored hash
  if (session.refreshTokenHash !== refreshTokenHash) {
    // Revoke the session
    session.revokedAt = new Date();
    await session.save();

    return {
      status: 401,
      message: "Refresh token reuse detected. Session revoked",
    };
  }

  // Find the user associated with the session
  const user = await User.findById(decoded.id);

  // Check whether the user exists and is active
  if (!user || !user.isActive) {
    return {
      status: 403,
      message: "User account is inactive",
    };
  }

  // Generate a new access token with the existing session ID
  const accessToken = jwt.sign(
    {
      id: user._id,
      sessionId: session._id.toString(),
    },
    process.env.JWT_SECRET_KEY,
    {
      expiresIn: process.env.JWT_ACCESS_EXPIRES,
    },
  );

  // Generate a new refresh token
  const newRefreshToken = jwt.sign(
    {
      id: user._id,
      sessionId: session._id.toString(),
      jti: crypto.randomUUID(),
    },
    process.env.JWT_REFRESH_KEY,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES,
    },
  );

  // Hash the new refresh token
  const newRefreshTokenHash = crypto
    .createHash("sha256")
    .update(newRefreshToken)
    .digest("hex");

  // Update the existing session
  session.refreshTokenHash = newRefreshTokenHash;

  // Extend session expiry
  session.expiresAt = new Date(
    Date.now() + convertToMs(process.env.JWT_REFRESH_EXPIRES),
  );

  // Save the updated session
  await session.save();

  // Return the new tokens
  return {
    status: 200,
    message: "Token refreshed successfully",
    token: accessToken,
    refreshToken: newRefreshToken,
  };
};

// Handle user logout
export const logoutService = async (refreshToken) => {
  // Verify the refresh token
  let decoded;

  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_KEY);
  } catch (error) {
    return {
      status: 401,
      message: "Invalid or expired refresh token",
    };
  }

  // Find the session using its ID
  const session = await Session.findById(decoded.sessionId);

  // Check whether the session exists and belongs to this user
  if (!session || session.user.toString() !== decoded.id) {
    return {
      status: 401,
      message: "Invalid session",
    };
  }

  // Check if the session is already revoked
  if (session.revokedAt) {
    return {
      status: 200,
      message: "Already logged out",
    };
  }

  // Hash the incoming refresh token
  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  // Verify that this is the latest refresh token
  if (session.refreshTokenHash !== refreshTokenHash) {
    return {
      status: 401,
      message: "Invalid refresh token",
    };
  }

  // Revoke the session
  session.revokedAt = new Date();
  await session.save();

  return {
    status: 200,
    message: "Logout successful",
  };
};

// Revoke all active sessions of a user
export const revokeUserSessions = async (userId) => {
  await Session.updateMany(
    {
      user: userId,
      revokedAt: null,
    },
    {
      revokedAt: new Date(),
    },
  );
};
