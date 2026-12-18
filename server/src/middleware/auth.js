const User = require('../models/User');
const { verifyToken } = require('../config/jwt');
const { ApiError } = require('./errorHandler');

const protect = async (req, res, next) => {
  try {
    const rawHeader = req.headers.authorization;
    const match = typeof rawHeader === 'string' ? rawHeader.trim().match(/^Bearer\s+(\S+)$/i) : null;
    if (!match) {
      return next(new ApiError(401, 'Authentication required'));
    }

    const token = match[1];
    const decoded = verifyToken(token);

    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new ApiError(401, 'User belonging to this token no longer exists'));
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { protect };
