const jwt = require('jsonwebtoken');

function generateToken(user) {
  const secret = process.env.JWT_SECRET || 'imovies-dev-secret-change-in-production';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  return jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name
    },
    secret,
    { expiresIn }
  );
}

function verifyToken(token) {
  const secret = process.env.JWT_SECRET || 'imovies-dev-secret-change-in-production';
  return jwt.verify(token, secret);
}

module.exports = { generateToken, verifyToken };
