const jwt = require('jsonwebtoken');

const JWT_ALGORITHM = 'HS256';

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || !secret.trim()) {
    throw new Error('JWT_SECRET is not configured in environment variables');
  }
  return secret;
};

const signToken = (userId) =>
  jwt.sign({ id: userId }, getJwtSecret(), {
    algorithm: JWT_ALGORITHM,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const verifyToken = (token) =>
  jwt.verify(token, getJwtSecret(), {
    algorithms: [JWT_ALGORITHM],
  });

module.exports = { getJwtSecret, signToken, verifyToken };
