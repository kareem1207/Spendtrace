const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/env');
const User = require('../models/User');
const AppError = require('../utils/AppError');

function createSession(user) {
  const token = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: '7d' });
  return { token, user: user.toJSON() };
}

async function register({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const user = await User.create({ name, email, passwordHash });
    return createSession(user);
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError(409, 'An account with this email already exists.');
    }
    throw error;
  }
}

async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const valid = user && await bcrypt.compare(password, user.passwordHash);

  if (!valid) {
    throw new AppError(401, 'Incorrect email or password.');
  }

  return createSession(user);
}

module.exports = { register, login };
