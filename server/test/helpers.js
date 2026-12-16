const { MongoMemoryServer } = require('mongodb-memory-server-core');
const mongoose = require('mongoose');
const request = require('supertest');
const { randomBytes } = require('node:crypto');

async function startDatabase() {
  const database = await MongoMemoryServer.create({ binary: { version: '8.3.16' } });
  process.env.NODE_ENV = 'test';
  process.env.MONGODB_CONNECTION_STRING = database.getUri();
  process.env.CLIENT_URL = 'http://127.0.0.1:5188';
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  const app = require('../src/app');
  await mongoose.connect(database.getUri());
  await Promise.all(mongoose.modelNames().map(name => mongoose.model(name).init()));

  async function stop() {
    await mongoose.disconnect();
    await database.stop();
  }
  return { app, stop };
}

async function register(app, name) {
  const credentials = { name, email: name + '@example.com', password: 'example-pass' };
  const response = await request(app).post('/api/auth/register').send(credentials).expect(201);
  return response.body;
}

function api(app, session, root = '') {
  return function call(method, path) {
    return request(app)[method](root + path).auth(session.token, { type: 'bearer' });
  };
}

module.exports = { startDatabase, register, api };
