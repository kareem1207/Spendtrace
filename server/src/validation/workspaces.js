const { z } = require('zod');
const { roles } = require('../models/Workspace');
const { email } = require('./auth');

const id = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID.');
const workspaceParams = z.object({ workspaceId: id });
const memberParams = workspaceParams.extend({ userId: id });

const create = z.object({
  name: z.string().trim().min(1, 'Enter a workspace name.'),
});

const changeRole = z.object({ role: z.enum(roles) });
const addMember = changeRole.extend({ email });

module.exports = { workspaceParams, memberParams, create, addMember, changeRole };
