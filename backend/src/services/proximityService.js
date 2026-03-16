// LAYER 3: The Brain (Business Logic)
// Uber H3 k-ring expansion logic lives here!

const h3 = require('h3-js');
const User = require('../models/User');
const logger = require('../utils/logger');
const haversine = require('../utils/haversine');

const RESOLUTION = 9; // ~174m hexagons
const INITIAL_RING = 1; // Start with k=1
const MAX_RING = 5; // Max expansion to k=5
const SEARCH_INTERVAL = 30000; // 30 seconds between expansions

/**
 * Find nearby helpers using H3 hexagonal grid expansion
 */
exports.findNearbyHelpers = async (latitude, longitude, currentRing = INITIAL_RING) => {
  try {
    logger.info(`Searching for helpers at (${latitude}, ${longitude}) with k-ring=${currentRing}`);

    // Convert lat/lng to H3 index
    const h3Index = h3.latLngToCell(latitude, longitude, RESOLUTION);

    // Get k-ring hexagons (expanding circle)
    const ring = h3.gridDisk(h3Index, currentRing);

    logger.info(`Generated ${ring.length} hexagons for k-ring=${currentRing}`);

    // Find users in these hexagons
    const helpers = await User.find({
      role: 'helper',
      isAvailable: true,
      h3Index: { $in: ring }
    }).select('_id name phone location');

    logger.info(`Found ${helpers.length} helpers in k-ring=${currentRing}`);

    // Calculate actual distances and sort
    const helpersWithDistance = helpers.map(helper => {
      const distance = haversine(
        latitude,
        longitude,
        helper.location.coordinates[1],
        helper.location.coordinates[0]
      );
      return { ...helper.toObject(), distance };
    });

    // Sort by distance
    helpersWithDistance.sort((a, b) => a.distance - b.distance);

    return helpersWithDistance;
  } catch (error) {
    logger.error('Error finding nearby helpers:', error);
    throw error;
  }
};

/**
 * Gradually expand search radius
 */
exports.expandSearch = async (incidentId, latitude, longitude, onHelpersFound) => {
  let currentRing = INITIAL_RING;
  let foundHelpers = [];

  const searchInterval = setInterval(async () => {
    try {
      if (currentRing > MAX_RING) {
        logger.warn(`Max ring reached for incident ${incidentId}`);
        clearInterval(searchInterval);
        return;
      }

      const helpers = await exports.findNearbyHelpers(latitude, longitude, currentRing);

      if (helpers.length > 0) {
        foundHelpers = helpers;
        onHelpersFound(helpers);
        logger.info(`Found ${helpers.length} helpers at ring ${currentRing}`);
        clearInterval(searchInterval);
      } else {
        logger.info(`No helpers found at ring ${currentRing}, expanding...`);
        currentRing++;
      }
    } catch (error) {
      logger.error('Error during search expansion:', error);
      clearInterval(searchInterval);
    }
  }, SEARCH_INTERVAL);

  return () => clearInterval(searchInterval); // Return cleanup function
};

/**
 * Update user's H3 index based on current location
 */
exports.updateUserH3Index = async (userId, latitude, longitude) => {
  try {
    const h3Index = h3.latLngToCell(latitude, longitude, RESOLUTION);
    
    await User.findByIdAndUpdate(userId, {
      h3Index,
      'location.coordinates': [longitude, latitude],
      lastLocationUpdate: new Date()
    });

    logger.info(`Updated H3 index for user ${userId}: ${h3Index}`);
    return h3Index;
  } catch (error) {
    logger.error('Error updating user H3 index:', error);
    throw error;
  }
};
