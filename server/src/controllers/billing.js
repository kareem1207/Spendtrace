const imports = require('../services/imports');
const budgets = require('../services/budgets');
const analytics = require('../services/analytics');
const { filters } = require('../../shared/schemas.mjs');

async function upload(req, res) {
  const item = await imports.save(req.workspace, req.user, req.file);
  res.status(201).json({ item });
}

async function list(req, res) {
  const files = await imports.list(req.workspace._id);
  res.json({ imports: files });
}

async function remove(req, res) {
  await imports.remove(req.workspace._id, req.params.id);
  res.status(204).end();
}

async function report(req, res) {
  const query = filters.parse(req.query);
  const result = await analytics.report(req.workspace, query);
  res.json(result);
}

async function saveBudget(req, res) {
  await budgets.save(req.workspace._id, req.body, req.params.id);
  res.status(204).end();
}

async function removeBudget(req, res) {
  await budgets.remove(req.workspace._id, req.params.id);
  res.status(204).end();
}

module.exports = { upload, list, remove, report, saveBudget, removeBudget };
