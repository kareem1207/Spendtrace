const { Workspace } = require('../models/Workspace');
const AppError = require('../utils/AppError');

// Run after requireAuth. Load current membership on every request so a role
// change or removal takes effect even while the caller's token is still valid.
function requireRole(...allowedRoles) {
  return async function checkMembership(req, res, next) {
    const workspace = await Workspace.findById(req.params.workspaceId);
    const membership = workspace?.findMember(req.user._id);

    // Outsiders should not be able to tell whether this workspace exists.
    if (!membership) {
      throw new AppError(404, 'Workspace not found.');
    }

    // An empty role list allows any member. Only members can receive a 403.
    if (allowedRoles.length > 0 && !allowedRoles.includes(membership.role)) {
      throw new AppError(403, 'Your role does not allow this action.');
    }

    req.workspace = workspace;
    req.membership = membership;
    next();
  };
}

module.exports = requireRole;
