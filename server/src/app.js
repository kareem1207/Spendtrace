const express = require('express');
const cors = require('cors');
const { CLIENT_URL } = require('./config/env');
const AppError = require('./utils/AppError');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/auth');
const workspaceRoutes = require('./routes/workspaces');

const app = express();
app.use(cors({ origin: [CLIENT_URL] }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/workspaces', workspaceRoutes);

app.use((req, res, next) => {
  next(new AppError(404, 'Route not found'));
});
app.use(errorHandler);

module.exports = app;
