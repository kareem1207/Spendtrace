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
  res.json({ user: auth.profile(req.user) });
}

async function rename(req, res) {
  await auth.rename(req.user, req.body.name);
  res.sendStatus(204);
}

async function saveCurrency(req, res) {
  await auth.saveCurrency(req.user, req.body.displayCurrency);
  res.sendStatus(204);
}

module.exports = { register, login, me, rename, saveCurrency };
