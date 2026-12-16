const imports = require('../services/imports');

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

module.exports = { upload, list, remove };
