const { Router } = require('express');
const workspaces = require('../controllers/workspaces');
const schemas = require('../validation/workspaces');
const requireAuth = require('../middleware/requireAuth');
const requireRole = require('../middleware/requireRole');
const validate = require('../middleware/validate');
const billing = require('./billing');
const github = require('./github');

const router = Router();
const workspaceId = validate(schemas.workspaceParams, 'params');
const memberIds = validate(schemas.memberParams, 'params');
const adminOnly = requireRole('admin');

router.post('/', requireAuth, validate(schemas.create), workspaces.create);
router.get('/', requireAuth, workspaces.list);
router.get('/:workspaceId', requireAuth, workspaceId, requireRole(), workspaces.getOne);
router.use('/:workspaceId/billing', requireAuth, workspaceId, billing);
router.use('/:workspaceId/github', requireAuth, workspaceId, github);

router.post(
  '/:workspaceId/members',
  requireAuth,
  workspaceId,
  adminOnly,
  validate(schemas.addMember),
  workspaces.addMember
);

router.patch(
  '/:workspaceId/members/:userId',
  requireAuth,
  memberIds,
  adminOnly,
  validate(schemas.changeRole),
  workspaces.changeRole
);

router.delete(
  '/:workspaceId/members/:userId',
  requireAuth,
  memberIds,
  adminOnly,
  workspaces.removeMember
);

module.exports = router;
