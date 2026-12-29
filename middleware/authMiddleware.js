import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Protect routes by verifying the user's JWT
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
    // Checks the token's signature and expiration
    decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
  } catch (error) {
    // Return 401 if the token is invalid or expired
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }

  try {
    // Find the user in MongoDB using the ID from the decoded JWT
    // Exclude the password field from the returned user document
    const user = await User.findById(decoded.id).select("-password");

    // Check whether the user still exists in the database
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

    // Attach the authenticated user to the request
    req.user = user;

    // Move to the next middleware or route controller
    next();
  } catch (error) {
    // Handle database or other server errors
    return res.status(500).json({
      message: "Authentication failed",
    });
  }
};