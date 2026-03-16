// The MAIN entry point. Binds Express + Socket.io

const http = require('http');
const app = require('./app');
const { initSocket } = require('./sockets/socketManager');
const mongoDb = require('./dal/mongoDb');
const redisDb = require('./dal/redisDb');
const escalationService = require('./services/escalationService');
const logger = require('./utils/logger');
const env = require('./config/env');

const PORT = env.PORT;

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
initSocket(server);

// Start server
async function startServer() {
  try {
    // Connect to databases
    logger.info('Connecting to databases...');
    await mongoDb.connect();
    redisDb.connect();

    // Start escalation monitoring
    escalationService.startMonitoring();

    // Start listening
    server.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT}`);
      logger.info(`Environment: ${env.NODE_ENV}`);
      logger.info(`MongoDB: ${env.MONGO_URI}`);
      logger.info(`Redis: ${env.REDIS_HOST}:${env.REDIS_PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  server.close(async () => {
    await mongoDb.disconnect();
    await redisDb.disconnect();
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully...');
  server.close(async () => {
    await mongoDb.disconnect();
    await redisDb.disconnect();
    logger.info('Server closed');
    process.exit(0);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the server
startServer();
