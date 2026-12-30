import crypto from "crypto";

// Validate CSRF tokens on requests that modify server data
export const validateCsrf = (req, res, next) => {
  // Get the CSRF token sent by the frontend
  const csrfToken = req.get("X-CSRF-Token");

  // Reject requests without a CSRF token
  if (!csrfToken) {
    return res.status(403).json({
      message: "CSRF token missing",
    });
  }

  // Get the stored CSRF hash in DB attached by protect middleware
  const storedHash = req.session?.csrfTokenHash;

  // Check whether a hash exists
  if (!storedHash) {
    return res.status(403).json({
      message: "CSRF token not configured",
    });
  }

  // Hash the received CSRF token from req
  const receivedHash = crypto
    .createHash("sha256")
    .update(csrfToken)
    .digest("hex");

  // Compare received hash with stored hash in db
  if (storedHash !== receivedHash) {
    return res.status(403).json({
      message: "Invalid CSRF token",
    });
  }

  next();
};
