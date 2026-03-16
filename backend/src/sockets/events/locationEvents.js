// LAYER 2: The Real-Time Engine
// Individual event listeners (e.g., locationUpdate)

const logger = require('../../utils/logger');
const redisDb = require('../../dal/redisDb');

/**
 * Handle location update from victim
 */
exports.handleLocationUpdate = async (socket, data) => {
  try {
    const { incidentId, latitude, longitude, userId } = data;

    if (!incidentId || !latitude || !longitude) {
      logger.warn('Invalid location update data', data);
      socket.emit('error', { message: 'Invalid location data' });
      return;
    }

    logger.info(`Location update for incident ${incidentId}: ${latitude}, ${longitude}`);

    // Store location in Redis for fast access
    await redisDb.setLocation(incidentId, { latitude, longitude, userId, timestamp: Date.now() });

    // Broadcast to all helpers in the incident room
    socket.to(`incident:${incidentId}`).emit('receive_sos_location', {
      incidentId,
      latitude,
      longitude,
      timestamp: Date.now()
    });

    // Acknowledge receipt
    socket.emit('location_ack', { incidentId, received: true });
  } catch (error) {
    logger.error('Error handling location update:', error);
    socket.emit('error', { message: 'Failed to process location update' });
  }
};

/**
 * Handle helper joining incident room
 */
exports.handleHelperJoin = async (socket, data) => {
  try {
    const { incidentId, helperId } = data;

    if (!incidentId || !helperId) {
      logger.warn('Invalid helper join data', data);
      socket.emit('error', { message: 'Invalid join data' });
      return;
    }

    // Join the incident room
    socket.join(`incident:${incidentId}`);
    logger.info(`Helper ${helperId} joined incident ${incidentId}`);

    // Get latest location from Redis
    const location = await redisDb.getLocation(incidentId);
    
    if (location) {
      socket.emit('receive_sos_location', {
        incidentId,
        ...location
      });
    }

    socket.emit('join_ack', { incidentId, joined: true });
  } catch (error) {
    logger.error('Error handling helper join:', error);
    socket.emit('error', { message: 'Failed to join incident' });
  }
};

/**
 * Handle incident resolution
 */
exports.handleIncidentResolved = async (socket, data) => {
  try {
    const { incidentId } = data;

    if (!incidentId) {
      logger.warn('Invalid incident resolution data', data);
      socket.emit('error', { message: 'Invalid incident ID' });
      return;
    }

    logger.info(`Incident ${incidentId} resolved`);

    // Notify all participants
    socket.to(`incident:${incidentId}`).emit('incident_resolved', { incidentId });
    socket.emit('incident_resolved', { incidentId });

    // Clean up Redis data
    await redisDb.deleteLocation(incidentId);
  } catch (error) {
    logger.error('Error handling incident resolution:', error);
    socket.emit('error', { message: 'Failed to resolve incident' });
  }
};
