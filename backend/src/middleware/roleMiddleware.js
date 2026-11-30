function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: 'Authentication required.',
        detail: 'User context not established.'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Access denied.',
        detail: `This endpoint requires one of the following roles: ${roles.join(', ')}. Current role is ${req.user.role}.`
      });
    }

    next();
  };
}

module.exports = { requireRole };
