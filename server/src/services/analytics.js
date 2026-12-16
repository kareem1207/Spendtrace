const { buildReport } = require('../../shared/report.mjs');
const BillingImport = require('../models/BillingImport');
const Budget = require('../models/Budget');
const github = require('./github');

async function report(workspace, filters) {
  const budgets = await Budget.find({ workspace: workspace._id }).sort({ month: -1, service: 1 });
  const charges = BillingImport.aggregate([
    { $match: { workspace: workspace._id } },
    { $unwind: '$charges' },
    { $replaceRoot: { newRoot: '$charges' } },
  ]).cursor();

  return buildReport(charges, filters, budgets, github.history(workspace));
}

module.exports = { report };
