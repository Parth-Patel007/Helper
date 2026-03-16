// LAYER 4: Data Access Layer (Crucial for you)
// Handles the Bidirectional Hash/Set mapping

const Redis = require('ioredis');
const logger = require('../utils/logger');

let redisClient = null;

/**
 * Initialize Redis client
 */
exports.connect = () => {
  try {
    const redisConfig = {
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      }
    };

    redisClient = new Redis(redisConfig);

    redisClient.on('connect', () => {
      logger.info('Redis connected successfully');
    });

    redisClient.on('error', (err) => {
      logger.error('Redis connection error:', err);
    });

    redisClient.on('close', () => {
      logger.warn('Redis connection closed');
    });

    return redisClient;
  } catch (error) {
    logger.error('Failed to initialize Redis:', error);
    throw error;
  }
};

/**
 * Get Redis client instance
 */
exports.getClient = () => {
  if (!redisClient) {
    throw new Error('Redis client not initialized');
  }
  return redisClient;
};

/**
 * Store location data for an incident (volatile, fast access)
 */
exports.setLocation = async (incidentId, locationData) => {
  try {
    const key = `incident:${incidentId}:location`;
    const value = JSON.stringify(locationData);
    
    // Store with 1 hour expiration
    await redisClient.setex(key, 3600, value);
    
    logger.info(`Stored location for incident ${incidentId}`);
    return true;
  } catch (error) {
    logger.error('Error setting location in Redis:', error);
    throw error;
  }
};

/**
 * Get location data for an incident
 */
exports.getLocation = async (incidentId) => {
  try {
    const key = `incident:${incidentId}:location`;
    const value = await redisClient.get(key);
    
    if (!value) {
      logger.warn(`No location found for incident ${incidentId}`);
      return null;
    }
    
    return JSON.parse(value);
  } catch (error) {
    logger.error('Error getting location from Redis:', error);
    throw error;
  }
};

/**
 * Delete location data for an incident
 */
exports.deleteLocation = async (incidentId) => {
  try {
    const key = `incident:${incidentId}:location`;
    await redisClient.del(key);
    
    logger.info(`Deleted location for incident ${incidentId}`);
    return true;
  } catch (error) {
    logger.error('Error deleting location from Redis:', error);
    throw error;
  }
};

/**
 * Store helper in proximity set for an incident
 */
exports.addHelperToIncident = async (incidentId, helperId, distance) => {
  try {
    const key = `incident:${incidentId}:helpers`;
    
    // Use sorted set with distance as score
    await redisClient.zadd(key, distance, helperId);
    
    logger.info(`Added helper ${helperId} to incident ${incidentId} at distance ${distance}m`);
    return true;
  } catch (error) {
    logger.error('Error adding helper to incident:', error);
    throw error;
  }
};

/**
 * Get helpers for an incident sorted by distance
 */
exports.getHelpersForIncident = async (incidentId, limit = 10) => {
  try {
    const key = `incident:${incidentId}:helpers`;
    
    // Get sorted by score (distance) ascending
    const helpers = await redisClient.zrange(key, 0, limit - 1, 'WITHSCORES');
    
    // Parse into array of objects
    const result = [];
    for (let i = 0; i < helpers.length; i += 2) {
      result.push({
        helperId: helpers[i],
        distance: parseFloat(helpers[i + 1])
      });
    }
    
    return result;
  } catch (error) {
    logger.error('Error getting helpers from Redis:', error);
    throw error;
  }
};

/**
 * Disconnect from Redis
 */
exports.disconnect = async () => {
  try {
    if (redisClient) {
      await redisClient.quit();
      logger.info('Redis disconnected');
    }
  } catch (error) {
    logger.error('Error disconnecting from Redis:', error);
    throw error;
  }
};
