const app = require('./app');
const { PORT } = require('./config/env');
const connectDatabase = require('./config/db');

async function start() {
  await connectDatabase();
  console.log('Database connected');
  app.listen(PORT, error => {
    if (error) {
      console.error('Could not start HTTP listener');
      process.exit(1);
    }
    console.log('Spendtrace API listening');
  });
}

start().catch(() => {
  console.error('API startup failed. Check database configuration and connectivity.');
  process.exit(1);
});
