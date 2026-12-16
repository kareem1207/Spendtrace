const Decimal = require('../utils/Decimal');
const BillingImport = require('../models/BillingImport');
const budgets = require('./budgets');
const { detectSpikes } = require('./spikes');

const dimensions = ['service', 'provider', 'region', 'account'];

function add(totals, key, amount) {
  const previous = totals.get(key) || new Decimal(0);
  totals.set(key, previous.plus(amount));
}

function breakdown(totals) {
  const items = [];
  for (const [name, value] of totals) {
    items.push({ name, cost: value.toNumber() });
  }
  return items.sort((a, b) => b.cost - a.cost);
}

async function report(workspace, filters) {
  const options = {};
  const groups = {};
  for (const dimension of dimensions) {
    options[dimension] = new Set();
    groups[dimension] = new Map();
  }

  const byService = new Map();
  const monthly = new Map();
  const daily = new Map();
  let total = new Decimal(0);

  const charges = BillingImport.aggregate([
    { $match: { workspace: workspace._id } },
    { $unwind: '$charges' },
    { $replaceRoot: { newRoot: '$charges' } },
  ]).cursor();

  for await (const charge of charges) {
    const { day, service } = charge;
    const cost = new Decimal(charge.cost.toString());
    const month = day.slice(0, 7);

    // Dashboard filters must never reduce the amount used for budget alerts.
    add(monthly, month, cost);
    add(monthly, month + service, cost);
    for (const dimension of dimensions) {
      options[dimension].add(charge[dimension]);
    }
    if (dimensions.some(key => filters[key] && charge[key] !== filters[key])) {
      continue;
    }

    // Keep pre-range days for the baseline even when viewing a single day.
    if (!byService.has(service)) {
      byService.set(service, new Map());
    }
    add(byService.get(service), day, cost);
    if ((filters.start && day < filters.start) || (filters.end && day > filters.end)) {
      continue;
    }

    total = total.plus(cost);
    add(daily, day, cost);
    for (const dimension of dimensions) {
      add(groups[dimension], charge[dimension], cost);
    }
  }

  for (const key of dimensions) {
    options[key] = Array.from(options[key]).sort();
    groups[key] = breakdown(groups[key]);
  }

  const days = breakdown(daily);
  days.sort((a, b) => a.name.localeCompare(b.name));
  return {
    options, groups, days,
    total: total.toNumber(),
    budgets: await budgets.list(workspace._id, monthly),
    spikes: detectSpikes(byService, filters, workspace.deployments || []),
    repo: workspace.githubRepo || null,
  };
}

module.exports = { report };
