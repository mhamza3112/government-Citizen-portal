const jwt = require('jsonwebtoken');
require('dotenv').config();

const authenticateToken = (req, reqRes, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return reqRes.status(401).json({
      success: false,
      message: 'Access Denied: No Token Provided',
      data: {}
    });
  }

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch (error) {
    return reqRes.status(401).json({
      success: false,
      message: 'Access Denied: Invalid or Expired Token',
      data: {}
    });
  }
};

const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: User authentication required',
        data: {}
      });
    }

    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have the required permissions',
        data: {}
      });
    }

    next();
  };
};

module.exports = {
  authenticateToken,
  requireRole
};
