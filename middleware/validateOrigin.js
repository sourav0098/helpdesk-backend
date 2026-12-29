
const validateOrigin = (req, res, next) => {
  // Only check requests that can change server data
  const safeMethods = ["GET", "HEAD", "OPTIONS"];

  if (safeMethods.includes(req.method)) {
    return next();
  }

  // Get the frontend URL from environment variables
  const allowedOrigin = process.env.CLIENT_URL;

  // Get the origin of the incoming request
  const requestOrigin = req.get("Origin");

  // Reject requests from unknown origins
  if (requestOrigin !== allowedOrigin) {
    return res.status(403).json({
      message: "Request origin not allowed",
    });
  }

  next();
};

export default validateOrigin;
