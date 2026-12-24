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

  // Check whether user exists
  if (!user) {
    return {
      status: 401,
      message: "Invalid email or password",
    };
  }

  // Check whether account is active
  if (!user.isActive) {
    return {
      status: 403,
      message: "Your account has been deactivated",
    };
  }

  // Compare entered password with stored password hash
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return {
      status: 401,
      message: "Invalid email or password",
    };
  }

  // Generate access token (short-lived)
  const accessToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET_KEY, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES,
  });

  // Create a unique ID for this login session
  const sessionId = new mongoose.Types.ObjectId();

  // Generate refresh token (long-lived)
  const refreshToken = jwt.sign(
    {
      id: user._id,
      sessionId: sessionId.toString(),
    },
    process.env.JWT_REFRESH_KEY,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES },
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

    // Date.now() returns the current time in milliseconds.
    // Add the refresh-token duration to calculate its expiry date.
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
  // Verify the refresh token
  let decoded;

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

  // Check whether the session exists and belongs to this user
  if (!session || session.user.toString() !== decoded.id) {
    return {
      status: 401,
      message: "Invalid session",
    };
  }

  // Check whether the session is revoked or expired
  if (session.revokedAt || session.expiresAt <= new Date()) {
    return {
      status: 401,
      message: "Session expired or revoked",
    };
  }

  // Hash the incoming refresh token
  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  // Check whether the incoming token matches the stored hash
  if (session.refreshTokenHash !== refreshTokenHash) {
    // Revoke the session if an old token is reused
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

  // Generate a new access token
  const accessToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET_KEY, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES,
  });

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

  // Check whether the session is already revoked
  if (session.revokedAt) {
    return {
      status: 200,
      message: "Already logged out",
    };
  }

  // Revoke the session
  session.revokedAt = new Date();

  // Save the updated session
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
