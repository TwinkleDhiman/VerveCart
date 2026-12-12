const env = require('./config/env');
const app = require('./app');
const prisma = require('./config/prisma');

async function startServer() {
  try {
    await prisma.$connect();
    console.log('PostgreSQL connected via Prisma ORM.');

    const server = app.listen(env.port, () => {
      console.log(`VerveCart API server listening on http://localhost:${env.port}`);
    });

    const shutdown = async () => {
      console.log('Shutting down API server...');
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
