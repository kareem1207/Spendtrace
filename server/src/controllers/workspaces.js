const workspaces = require('../services/workspaces');

async function create(req, res) {
  const workspace = await workspaces.create(req.body.name, req.user._id);
  res.status(201).json({ workspace });
}

async function list(req, res) {
  const mine = await workspaces.list(req.user._id);
  res.json({ workspaces: mine });
}

async function getOne(req, res) {
  const workspace = await workspaces.details(req.workspace, req.membership.role);
  res.json({ workspace });
}

async function addMember(req, res) {
  await workspaces.addMember(req.workspace, req.body);
  res.status(204).end();
}

async function changeRole(req, res) {
  await workspaces.changeRole(req.workspace, req.params.userId, req.body.role);
  res.status(204).end();
}

async function removeMember(req, res) {
  await workspaces.removeMember(req.workspace, req.params.userId);
  res.status(204).end();
}

module.exports = { create, list, getOne, addMember, changeRole, removeMember };
