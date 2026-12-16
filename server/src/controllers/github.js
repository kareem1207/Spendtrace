const github = require('../services/github');

function history(req, res) {
  res.json(github.history(req.workspace));
}

async function link(req, res) {
  const { repo, token } = req.body;
  const result = await github.sync(req.workspace, repo, token);
  res.json(result);
}

async function refresh(req, res) {
  const workspace = req.workspace;
  const result = await github.sync(workspace, workspace.githubRepo, req.body.token);
  res.json(result);
}

async function unlink(req, res) {
  await github.unlink(req.workspace);
  res.status(204).end();
}

module.exports = { history, link, refresh, unlink };
