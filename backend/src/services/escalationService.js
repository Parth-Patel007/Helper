// LAYER 3: The Brain (Business Logic)
// Handles the 15-min / 0-helper timeout

const Incident = require('../models/Incident');
const logger = require('../utils/logger');
const firebaseService = require('./firebaseService');

const TIMEOUT_15_MIN = 15 * 60 * 1000; // 15 minutes in milliseconds
const CHECK_INTERVAL = 60 * 1000; // Check every 60 seconds

/**
 * Monitor incident and escalate if necessary
 */
exports.monitorIncident = async (incidentId) => {
  try {
    const incident = await Incident.findById(incidentId);

    if (!incident || incident.status !== 'active') {
      logger.info(`Incident ${incidentId} is not active, stopping monitoring`);
      return;
    }

    const elapsedTime = Date.now() - new Date(incident.createdAt).getTime();
    const hasHelpers = incident.assignedHelpers && incident.assignedHelpers.length > 0;

    // Check if 15 minutes have passed
    if (elapsedTime >= TIMEOUT_15_MIN && !hasHelpers) {
      logger.warn(`Escalating incident ${incidentId} - 15 min timeout with no helpers`);
      await exports.escalateToAuthorities(incidentId);
      return;
    }

    // Check if no helpers found
    if (elapsedTime >= 5 * 60 * 1000 && !hasHelpers) {
      logger.warn(`No helpers found for incident ${incidentId} after 5 minutes`);
      await exports.escalateToAuthorities(incidentId);
      return;
    }

    logger.info(`Incident ${incidentId} is being monitored - ${Math.round(elapsedTime / 1000)}s elapsed`);
  } catch (error) {
    logger.error('Error monitoring incident:', error);
  }
};

/**
 * Escalate incident to emergency authorities
 */
exports.escalateToAuthorities = async (incidentId) => {
  try {
    const incident = await Incident.findById(incidentId)
      .populate('userId', 'name phone email');

    if (!incident) {
      logger.error(`Incident ${incidentId} not found for escalation`);
      return;
    }

    // Update incident status
    incident.status = 'escalated';
    incident.escalatedAt = new Date();
    await incident.save();

    logger.warn(`Incident ${incidentId} ESCALATED to authorities`);

    // Send notification to authorities (placeholder)
    // TODO: Integrate with emergency services API
    const alertData = {
      incidentId: incident._id,
      userId: incident.userId._id,
      userName: incident.userId.name,
      userPhone: incident.userId.phone,
      location: {
        latitude: incident.location.coordinates[1],
        longitude: incident.location.coordinates[0]
      },
      medicalInfo: incident.medicalInfo,
      timestamp: incident.createdAt
    };

    // Send push notification
    await firebaseService.sendEmergencyAlert(alertData);

    // Log to external system
    logger.error('EMERGENCY ESCALATION:', JSON.stringify(alertData, null, 2));

    return true;
  } catch (error) {
    logger.error('Error escalating to authorities:', error);
    throw error;
  }
};

/**
 * Start monitoring all active incidents
 */
exports.startMonitoring = () => {
  setInterval(async () => {
    try {
      const activeIncidents = await Incident.find({ status: 'active' });
      
      for (const incident of activeIncidents) {
        await exports.monitorIncident(incident._id);
      }
    } catch (error) {
      logger.error('Error in monitoring loop:', error);
    }
  }, CHECK_INTERVAL);

  logger.info('Escalation monitoring service started');
};
