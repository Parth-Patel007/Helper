// LAYER 2: The Real-Time Engine
// Initializes the io instance and manages rooms

const { Server } = require('socket.io');
const logger = require('../utils/logger');
const locationEvents = require('./events/locationEvents');

let io = null;

/**
 * Initialize Socket.IO server
 */
exports.initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*', // TODO: Configure proper CORS in production
      methods: ['GET', 'POST']
    },
    transports: ['websocket', 'polling']
  });

  io.on('connection', (socket) => {
    logger.info(`Client connected: ${socket.id}`);

    // Location update from victim
    socket.on('send_sos_location', (data) => {
      locationEvents.handleLocationUpdate(socket, data);
    });

    // Helper joins incident
    socket.on('join_incident', (data) => {
      locationEvents.handleHelperJoin(socket, data);
    });

    // Incident resolved
    socket.on('resolve_incident', (data) => {
      locationEvents.handleIncidentResolved(socket, data);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      logger.info(`Client disconnected: ${socket.id}`);
    });

    // Handle errors
    socket.on('error', (error) => {
      logger.error('Socket error:', error);
    });
  });

  logger.info('Socket.IO initialized successfully');
  return io;
};

/**
 * Get Socket.IO instance
 */
exports.getIO = () => {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
};
