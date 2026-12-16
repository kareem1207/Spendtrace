const Decimal = require('../utils/Decimal');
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

function track(budget, totals) {
  const { id, month, service, amount, threshold } = budget;
  const spent = totals.get(month + service) || new Decimal(0);
  const used = spent.times(100).div(amount);
  let status = 'on track';
  if (used.gte(100)) {
    status = 'limit reached';
  } else if (used.gte(threshold)) {
    status = 'warning';
  }
  return {
    id, month, service, amount, threshold, status,
    spent: spent.toNumber(),
    remaining: new Decimal(amount).minus(spent).toNumber(),
    percent: used.toDecimalPlaces(2).toNumber(),
  };
}

async function list(workspace, totals) {
  const budgets = await Budget.find({ workspace }).sort({ month: -1, service: 1 });
  return budgets.map(budget => track(budget, totals));
}

module.exports = { save, remove, list };
