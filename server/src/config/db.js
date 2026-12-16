const mongoose = require('mongoose');
const env = require('./env');

module.exports = function connectDatabase() {
  return mongoose.connect(env.MONGODB_CONNECTION_STRING);
};
