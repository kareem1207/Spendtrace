const mongoose = require('mongoose');

const roles = ['admin', 'finance', 'engineer'];

const memberSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: roles, required: true },
}, { _id: false });

const deploymentSchema = new mongoose.Schema({
  githubId: String,
  sha: String,
  ref: String,
  environment: String,
  actor: String,
  state: String,
  createdAt: Date,
  succeededAt: Date,
}, { _id: false });

const workspaceSchema = new mongoose.Schema({
  name: { type: String, trim: true, required: true },
  members: [memberSchema],
  githubRepo: { type: String, trim: true },
  githubSyncedAt: Date,
  deployments: [deploymentSchema],
  currency: { type: String, default: 'USD' },
}, {
  timestamps: true,
  // Concurrent edits must not bypass duplicate or last-admin checks.
  optimisticConcurrency: true,
});

workspaceSchema.methods.findMember = function (userId) {
  return this.members.find(member => member.user.equals(userId));
};

const Workspace = mongoose.model('Workspace', workspaceSchema);

module.exports = { Workspace, roles };
