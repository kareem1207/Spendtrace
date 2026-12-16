const app = require('./app');
const { PORT } = require('./config/env');
const connectDatabase = require('./config/db');

async function start() {
  await connectDatabase();
  console.log('Database connected');
  app.listen(PORT, error => {
    if (error) {
      if (error.code === 'EADDRINUSE') {
        console.error('API port already in use. Stop the other server before restarting.');
      } else {
        console.error('Could not start HTTP listener', error.code);
      }
      process.exit(1);
    }
    console.log('Spendtrace API listening');
  });
}

start().catch(() => {
  console.error('API startup failed. Check database configuration and connectivity.');
  process.exit(1);
});
