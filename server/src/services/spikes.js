const Decimal = require('../utils/Decimal');

const dayMs = 86400000;

function nearbyDeployments(day, deployments) {
  const midnight = Date.parse(day);
  return deployments.filter(deployment => {
    if (!deployment.succeededAt) {
      return false;
    }
    const time = Date.parse(deployment.succeededAt);
    // A daily charge has no reliable intraday order relative to a release.
    return time >= midnight - dayMs && time < midnight + dayMs;
  });
}

function detectSpikes(byService, filters, deployments) {
  const spikes = [];
  for (const [service, days] of byService) {
    for (const [day, cost] of days) {
      if ((filters.start && day < filters.start) || (filters.end && day > filters.end)) {
        continue;
      }

      let sum = new Decimal(0);
      let count = 0;
      for (let offset = 1; offset <= 7; offset++) {
        const prior = new Date(Date.parse(day) - offset * dayMs);
        const amount = days.get(prior.toISOString().slice(0, 10));
        // A missing bill is different from a reported zero.
        if (amount !== undefined) {
          sum = sum.plus(amount);
          count++;
        }
      }
      if (count < 3) {
        continue;
      }

      const baseline = sum.div(count);
      const increase = cost.minus(baseline);
      if (baseline.lt(0) || increase.lt(5) || cost.lt(baseline.times(1.5))) {
        continue;
      }
      spikes.push({
        service, day, count,
        cost: cost.toNumber(),
        baseline: baseline.toNumber(),
        increase: increase.toNumber(),
        deployments: nearbyDeployments(day, deployments),
      });
    }
  }
  return spikes.sort((a, b) => b.increase - a.increase);
}

module.exports = { detectSpikes };
