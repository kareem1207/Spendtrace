const auth = require('../services/auth');

async function register(req, res) {
  const session = await auth.register(req.body);
  res.status(201).json(session);
}

async function login(req, res) {
  const session = await auth.login(req.body);
  res.json(session);
}

function me(req, res) {
  res.json({ user: req.user });
}

module.exports = { register, login, me };
