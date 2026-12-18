const { ApiError } = require('./errorHandler');

const createRateLimiter = ({ windowMs = 15 * 60 * 1000, max = 20 } = {}) => {
  const hits = new Map();

  return (req, res, next) => {
    if (process.env.NODE_ENV === 'test') {
      return next();
    }

    const now = Date.now();
    const key = req.ip || 'unknown';
    const entry = hits.get(key);

    if (!entry || now > entry.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      return next(
        new ApiError(429, 'Too many requests, please try again later')
      );
    }

    return next();
  };
};

module.exports = { createRateLimiter };
