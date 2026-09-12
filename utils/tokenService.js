const jwt = require('jsonwebtoken');
const ms = require('ms'); 
const RefreshToken = require('../models/RefreshToken');

exports.generateAndSaveTokens = async (user, res) => {
  const refreshTokenTtl = process.env.REFRESH_TOKEN_TTL || '7d';
 
  const refreshTtlMs = ms(refreshTokenTtl);

  const accessToken = jwt.sign(
    { id: user._id, role: user.role },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_TTL || '15m' }
  );

  const refreshToken = jwt.sign(
    { id: user._id },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: refreshTokenTtl }
  );

  const expiresAt = new Date(Date.now() + refreshTtlMs);

  await RefreshToken.create({
    token: refreshToken,
    user: user._id,
    expiresAt,
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: refreshTtlMs, 
  });

  return accessToken;
};