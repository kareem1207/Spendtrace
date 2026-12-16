const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { startDatabase, register, api } = require('./helpers');

let database;
let first;
let second;
let root;
let owner;
let teammate;

before(async () => {
  database = await startDatabase();
  const { app } = database;
  owner = await register(app, 'alice');
  teammate = await register(app, 'bob');
  const result = await api(app, owner)('post', '/api/workspaces').send({ name: 'One' }).expect(201);
  root = '/api/workspaces/' + result.body.workspace.id;
  first = api(app, owner, root);
  second = api(app, teammate, root);
});

after(async () => {
  await database?.stop();
});

test('registration, login, session restoration and API errors', async () => {
  const { app } = database;
  const credentials = { email: 'ALICE@example.com', password: 'example-pass' };
  await request(app).get('/api/health').expect(200, { status: 'ok' });
  await request(app).get('/api/auth/me').expect(401);
  await request(app).get('/api/auth/me').auth('invalid', { type: 'bearer' }).expect(401);
  await request(app).post('/api/auth/register').send({ name: 'Duplicate', ...credentials }).expect(409);
  await request(app).post('/api/auth/login').type('json').send('{').expect(400);
  const login = await request(app).post('/api/auth/login').send(credentials).expect(200);
  const me = await api(app, login.body)('get', '/api/auth/me').expect(200);
  assert.deepEqual(me.body.user, owner.user);
  assert.deepEqual(Object.keys(owner.user).sort(), ['displayCurrency', 'email', 'id', 'name']);
  assert.equal(owner.user.displayCurrency, 'auto');
  const wrong = await request(app).post('/api/auth/login').send({
    ...credentials, password: 'unknown-password',
  }).expect(401);
  const missing = await request(app).post('/api/auth/login').send({
    ...credentials, email: 'missing@example.com',
  }).expect(401);
  assert.deepEqual(wrong.body, missing.body);
  assert.ok(Array.isArray(missing.body.error.details));
  await first('delete', '/billing/imports/invalid').expect(400);
});

test('profile edits only change the signed-in user’s display name', async () => {
  const { app } = database;
  const path = '/api/auth/me';
  const alice = api(app, owner);
  await request(app).patch(path).send({ name: 'Alice' }).expect(401);
  await alice('patch', path).send({ name: '   ' }).expect(400);
  await alice('patch', path).send({
    name: '  Alice Chen  ', id: teammate.user.id, email: 'other@example.com', displayCurrency: 'GBP',
  }).expect(204);
  const me = await alice('get', path).expect(200);
  const bob = await api(app, teammate)('get', path).expect(200);
  assert.deepEqual(me.body.user, { ...owner.user, name: 'Alice Chen' });
  assert.deepEqual(bob.body.user, teammate.user);
  const response = await first('get', '').expect(200);
  assert.equal(response.body.workspace.members[0].user.name, 'Alice Chen');
});

test('currency preferences are private to the signed-in account', async () => {
  const { app } = database;
  const path = '/api/auth/currency';
  const alice = api(app, owner);
  await request(app).patch(path).send({ displayCurrency: 'GBP' }).expect(401);
  await alice('patch', path).send({ displayCurrency: 'XYZ' }).expect(400);
  await alice('patch', path).send({ displayCurrency: 'INR', id: teammate.user.id }).expect(204);
  const me = await alice('get', '/api/auth/me').expect(200);
  const bob = await api(app, teammate)('get', '/api/auth/me').expect(200);
  assert.equal(me.body.user.displayCurrency, 'INR');
  assert.equal(bob.body.user.displayCurrency, 'auto');
  await alice('patch', path).send({ displayCurrency: 'auto' }).expect(204);
});

test('rates require login and cache only usable USD quotes', async t => {
  const { app } = database;
  const date = new Date().toISOString().slice(0, 10);
  const quote = { base: 'USD', quote: 'INR', rate: 90, date };
  const provider = t.mock.method(global, 'fetch', async () => Response.json([
    quote,
    { ...quote, quote: 'GBP', rate: -1 },
    { ...quote, quote: 'EUR', base: 'CNY' },
    { ...quote, quote: 'CAD', date: '2000-01-01' },
  ]));
  await request(app).get('/api/rates').expect(401);
  const expected = { rates: { INR: { rate: 90, date } } };
  await api(app, owner)('get', '/api/rates').expect(200, expected);
  await api(app, teammate)('get', '/api/rates').expect(200, expected);
  assert.equal(provider.mock.callCount(), 1);
});

test('membership is checked on every request and the last admin survives concurrent removals', async () => {
  const add = { email: teammate.user.email, role: 'finance' };
  await second('get', '').expect(404);
  await second('post', '/members').send(add).expect(404);
  await first('post', '/members').send(add).expect(204);
  await first('post', '/members').send(add).expect(409);
  const ownerPath = '/members/' + owner.user.id;
  const teammatePath = '/members/' + teammate.user.id;
  await second('post', '/members').send(add).expect(403);
  await second('patch', ownerPath).send({ role: 'finance' }).expect(403);
  await second('delete', ownerPath).expect(403);
  await first('patch', ownerPath).send({ role: 'engineer' }).expect(409);
  await first('delete', ownerPath).expect(409);
  await first('patch', teammatePath).send({ role: 'admin' }).expect(204);
  const results = await Promise.all([first('delete', ownerPath), second('delete', teammatePath)]);
  assert.deepEqual(results.map(result => result.status).sort(), [204, 409]);
  const remaining = results[0].status === 204 ? second : first;
  const removed = remaining === first ? second : first;
  const workspace = await remaining('get', '').expect(200);
  assert.equal(workspace.body.workspace.members.length, 1);
  assert.equal(workspace.body.workspace.role, 'admin');
  await removed('get', '/billing/analytics').expect(404);
});

test('even a shared admin cannot edit another workspace’s imports or budgets by ID', async () => {
  const create = api(database.app, owner);
  const a = await create('post', '/api/workspaces').send({ name: 'A' }).expect(201);
  const b = await create('post', '/api/workspaces').send({ name: 'B' }).expect(201);
  const pathA = '/api/workspaces/' + a.body.workspace.id + '/billing';
  const pathB = '/api/workspaces/' + b.body.workspace.id + '/billing';
  const csv = Buffer.from('ServiceName,ChargePeriodStart,BillingCurrency,BilledCost\nAPI,2026-12-15,USD,25');
  const upload = await create('post', pathA + '/imports').attach('file', csv, 'one.csv').expect(201);
  const budget = { month: '2026-12', amount: 30 };
  await create('post', pathA + '/budgets').send(budget).expect(204);
  const report = await create('get', pathA + '/analytics').expect(200);
  const id = report.body.budgets[0].id;
  await create('put', pathB + '/budgets/' + id).send(budget).expect(404);
  await create('delete', pathB + '/budgets/' + id).expect(404);
  await create('delete', pathB + '/imports/' + upload.body.item.id).expect(404);
  const empty = await create('get', pathB + '/analytics').expect(200);
  assert.equal(empty.body.total, 0);
  assert.deepEqual(empty.body.budgets, []);
  await create('post', pathB + '/imports').attach('file', csv, 'one.csv').expect(201);
});
