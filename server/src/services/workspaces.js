const { Workspace } = require('../models/Workspace');
const User = require('../models/User');
const AppError = require('../utils/AppError');

function summary(workspace, role) {
  return {
    id: workspace.id,
    name: workspace.name,
    currency: workspace.currency,
    role,
  };
}

async function create(name, userId) {
  const workspace = await Workspace.create({
    name,
    members: [{ user: userId, role: 'admin' }],
  });
  return summary(workspace, 'admin');
}

async function list(userId) {
  const workspaces = await Workspace.find({ 'members.user': userId });
  return workspaces.map(workspace => {
    const membership = workspace.findMember(userId);
    return summary(workspace, membership.role);
  });
}

async function details(workspace, role) {
  await workspace.populate('members.user', 'name email');
  return {
    ...summary(workspace, role),
    members: workspace.members,
  };
}

async function addMember(workspace, { email, role }) {
  const user = await User.findOne({ email });
  if (!user) {
    throw new AppError(404, 'No account found. Ask them to register first.');
  }
  if (workspace.findMember(user._id)) {
    throw new AppError(409, 'This person is already a member.');
  }

  workspace.members.push({ user: user._id, role });
  await workspace.save();
}

function getEditableMember(workspace, userId, newRole) {
  const member = workspace.findMember(userId);
  if (!member) {
    throw new AppError(404, 'Member not found.');
  }

  // Removing a member has no new role, so the same check covers both actions.
  if (member.role === 'admin' && newRole !== 'admin') {
    const admins = workspace.members.filter(item => item.role === 'admin');
    if (admins.length === 1) {
      throw new AppError(409, 'Add another admin before changing the last admin.');
    }
  }

  return member;
}

async function changeRole(workspace, userId, role) {
  const member = getEditableMember(workspace, userId, role);
  member.role = role;
  await workspace.save();
}

async function removeMember(workspace, userId) {
  const member = getEditableMember(workspace, userId);
  workspace.members.splice(workspace.members.indexOf(member), 1);
  await workspace.save();
}

module.exports = { create, list, details, addMember, changeRole, removeMember };
