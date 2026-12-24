// Check whether the user has the required role
export const authorize = (...roles) => {
  return (req, res, next) => {
    // Check whether the user's role is allowed
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to perform this action",
      });
    }

    // If user is authorized allow the request to continue
    next();
  };
};
