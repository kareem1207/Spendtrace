const Budget = require('../models/Budget');
const AppError = require('../utils/AppError');

async function save(workspace, values, id) {
  try {
    if (!id) {
      await Budget.create({ ...values, workspace });
      return;
    }
    const result = await Budget.updateOne({ _id: id, workspace }, values);
    if (!result.matchedCount) {
      throw new AppError(404, 'Budget not found.');
    }
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError(409, 'A budget already exists for that month and scope.');
    }
    throw error;
  }
}

async function remove(workspace, id) {
  const result = await Budget.deleteOne({ _id: id, workspace });
  if (!result.deletedCount) {
    throw new AppError(404, 'Budget not found.');
  }
}

module.exports = { save, remove };
