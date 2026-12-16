const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { JWT_SECRET } = require('../config/env');
const User = require('../models/User');
const AppError = require('../utils/AppError');

async function requireAuth(req, res, next) {
  const header = req.get('Authorization') || '';
  const match = header.match(/^Bearer (\S+)$/i);
  if (!match) {
    throw new AppError(401, 'Please log in.');
  }

  let payload;
  try {
    payload = jwt.verify(match[1], JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new AppError(401, 'Please log in again.');
  }

  if (!mongoose.isObjectIdOrHexString(payload.sub)) {
    throw new AppError(401, 'Please log in again.');
  }

  req.user = await User.findById(payload.sub);
  if (!req.user) {
    throw new AppError(401, 'Please log in again.');
  }
  next();
}

module.exports = requireAuth;
