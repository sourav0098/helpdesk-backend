
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Session from "../models/Session.js";

// Protect routes by verifying the user's JWT and session
export const protect = async (req, res, next) => {
  
  // Get access token from the HttpOnly cookie
  const token = req.cookies.accessToken;

  // Check whether the access token exists
  if (!token) {
    return res.status(401).json({
      message: "Access denied. No token provided.",
    });
  }

  let decoded;

  try {
    // Verify the JWT using our secret key
    decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }

  try {
    // Check whether the access token contains a session ID
    if (!decoded.sessionId) {
      return res.status(401).json({
        message: "Invalid session",
      });
    }

    // Find an active session belonging to this user
    const session = await Session.findOne({
      _id: decoded.sessionId,
      user: decoded.id,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    // Reject requests without a valid active session
    if (!session) {
      return res.status(401).json({
        message: "Session expired or revoked",
      });
    }

    // Find the user and exclude the password
    const user = await User.findById(decoded.id).select("-password");

    // Check whether the user still exists
    if (!user) {
      return res.status(401).json({
        message: "User no longer exists",
      });
    }

    // Check whether the account is active
    if (!user.isActive) {
      return res.status(403).json({
        message: "Your account has been deactivated",
      });
    }

    // Attach user and session to the request
    req.user = user;
    req.session = session;

    // Continue to the next middleware
    next();
  } catch (error) {
    return res.status(500).json({
      message: "Authentication failed",
    });
  }
};
