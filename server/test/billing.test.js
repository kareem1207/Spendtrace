const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { startDatabase, register, api } = require('./helpers');

let database;
let admin;
let finance;
let engineer;
let outsider;
let workspaceId;
const header = 'ChargePeriodStart,ServiceName,BilledCost,BillingCurrency,ProviderName,RegionName,BillingAccountId';
const example = [
  header,
  '2026-01-01T01:00:00+02:00,"Database, SQL",1.125,USD,AWS,West,1',
  '2026-01-01,Storage,-0.125,USD,Google,East,2',
].join('\n');

before(async () => {
  database = await startDatabase();
  const { app } = database;
  const owner = await register(app, 'owner');
  const billing = await register(app, 'billing');
  const developer = await register(app, 'developer');
  const other = await register(app, 'other');
  const created = await api(app, owner)('post', '/api/workspaces').send({ name: 'Cloud' }).expect(201);
  workspaceId = created.body.workspace.id;
  const root = '/api/workspaces/' + workspaceId;
  admin = api(app, owner, root);
  finance = api(app, billing, root);
  engineer = api(app, developer, root);
  outsider = api(app, other, root);
  await admin('post', '/members').send({ email: billing.user.email, role: 'finance' }).expect(204);
  await admin('post', '/members').send({ email: developer.user.email, role: 'engineer' }).expect(204);
});

after(async () => {
  await database?.stop();
});

function upload(actor, csv, name = 'charges.csv') {
  return actor('post', '/billing/imports').attach('file', Buffer.from(csv), name);
}

test('imports a complete CSV once and removes the batch as a unit', async () => {
  const response = await upload(finance, example).expect(201);
  const item = response.body.item;
  assert.equal(item.total, 1);
  assert.equal(item.start, '2025-12-31');
  assert.equal(item.rowCount, 2);
  await upload(admin, example, 'renamed.csv').expect(409);
  const list = await engineer('get', '/billing/imports').expect(200);
  assert.deepEqual(list.body.imports, [item]);
  await engineer('delete', '/billing/imports/' + item.id).expect(403);
  await admin('delete', '/billing/imports/' + item.id).expect(204);
  await finance('delete', '/billing/imports/' + item.id).expect(404);
});

test('invalid uploads leave no partial charges', async () => {
  for (const bad of ['bad', header, example + ',extra', example.replace('Storage', ''),
    example.replace('-0.125', 'NaN'), example.replace('USD', 'INR'),
    example.replace('2026-01-01', '2026-02-30')]) {
    const response = await upload(admin, bad).expect(400);
    assert.ok(response.body.error.message);
  }
  await upload(admin, example, 'bad.txt').expect(400);
  await upload(admin, 'x'.repeat(5 * 1024 * 1024 + 1)).expect(413);
  const list = await admin('get', '/billing/imports').expect(200);
  assert.deepEqual(list.body.imports, []);
});

test('access is checked before parsing uploads', async () => {
  await upload(engineer, example).expect(403);
  await upload(outsider, example).expect(404);
  await outsider('get', '/billing/imports').expect(404);
});
