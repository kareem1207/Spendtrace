const { test } = require('node:test');
const assert = require('node:assert/strict');
const parseFocus = require('../shared/parseFocus.mjs').default;
const { detectSpikes } = require('../shared/spikes.mjs');
const Decimal = require('../shared/Decimal.mjs').default;

const columns = 'ChargePeriodStart,ChargePeriodEnd,ServiceName,BilledCost,BillingCurrency,ServiceProviderName';

test('reads a UTF-8 BOM, modern provider names and exact credits at different scales', () => {
  const csv = [
    '\uFEFF' + columns,
    '2026-12-01,2026-12-02,Compute,1000000000000,USD,AWS',
    '2026-12-01,2026-12-02,Compute,1e-10,USD,AWS',
    '2026-12-01,2026-12-02,Compute,-1000000000000,USD,AWS',
  ].join('\r\n');
  const result = parseFocus(Buffer.from(csv), 'USD');
  assert.equal(result.charges[0].provider, 'AWS');
  assert.equal(Number(result.total), 1e-10);
});

test('rejects reversed periods, invalid encodings and duplicate columns', () => {
  const csv = columns + '\n2026-01-02,2026-01-01,API,1,USD,Example';
  assert.throws(() => parseFocus(Buffer.from(csv), 'USD'), /must be after/);
  assert.throws(() => parseFocus(Buffer.from([255]), 'USD'), /UTF-8/);
  assert.throws(() => parseFocus(Buffer.from(columns + ',ServiceName'), 'USD'), /unique/);
});

function spikes(costs) {
  const days = new Map();
  costs.forEach((cost, index) => {
    if (cost !== null) {
      const day = String(index + 1).padStart(2, '0');
      days.set('2026-01-' + day, new Decimal(cost));
    }
  });
  return detectSpikes(new Map([['API', days]]), {}, []);
}

test('requires both absolute and relative thresholds and three actual days', () => {
  assert.equal(spikes([10, 10, null, 50]).length, 0);
  assert.equal(spikes([10, 10, 10, 15]).length, 1);
  assert.equal(spikes([100, 100, 100, 149]).length, 0);
  assert.equal(spikes([1, 1, 1, 4]).length, 0);
  assert.equal(spikes([0, 0, 0, 5])[0].increase, 5);
  assert.equal(spikes([-1, -1, -1, 10]).length, 0);
  assert.equal(spikes([1, 1, 1, null, null, null, null, null, 10]).length, 0);
});
