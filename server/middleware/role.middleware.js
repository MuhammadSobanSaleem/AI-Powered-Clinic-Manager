const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Required role: ${roles.join(" or ")}`,
      });
    }
    next();
  };
};

const requirePro = (req, res, next) => {
  if (req.user.subscriptionPlan !== "pro") {
    return res.status(403).json({
      message: "This feature requires a Pro subscription",
    });
  }
  next();
};

module.exports = { authorizeRoles, requirePro };