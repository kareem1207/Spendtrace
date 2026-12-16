const { createHash } = require('node:crypto');
const BillingImport = require('../models/BillingImport');
const AppError = require('../utils/AppError');
const parseFocus = require('../../shared/parseFocus.mjs').default;

function summary(item) {
  return {
    id: item.id,
    filename: item.filename,
    uploadedBy: item.uploadedBy,
    createdAt: item.createdAt,
    rowCount: item.rowCount,
    total: Number(item.total),
    currency: item.currency,
    start: item.start,
    end: item.end,
  };
}

async function save(workspace, user, file) {
  const parsed = parseFocus(file.buffer, workspace.currency);
  const digest = createHash('sha256').update(file.buffer).digest('hex');
  try {
    const item = await BillingImport.create({
      ...parsed,
      workspace: workspace._id,
      filename: file.originalname,
      uploadedBy: user.name,
      digest,
      currency: workspace.currency,
    });
    return summary(item);
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError(409, 'This CSV has already been imported into this workspace.');
    }
    throw error;
  }
}

async function list(workspace) {
  const files = await BillingImport.find({ workspace }).sort({ createdAt: -1 });
  return files.map(summary);
}

async function remove(workspace, id) {
  const result = await BillingImport.deleteOne({ _id: id, workspace });
  if (!result.deletedCount) {
    throw new AppError(404, 'Import not found.');
  }
}

module.exports = { save, list, remove };
