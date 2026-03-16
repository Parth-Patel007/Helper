// LAYER 1: The HTTP REST API
// Handles Requests/Responses (Sends HTTP 200 OK)

const Incident = require('../../models/Incident');
const logger = require('../../utils/logger');

/**
 * Create a new SOS incident
 */
exports.createSOS = async (req, res) => {
  try {
    const { userId, latitude, longitude, medicalInfo } = req.body;

    if (!userId || !latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: userId, latitude, longitude'
      });
    }

    const incident = new Incident({
      userId,
      location: {
        type: 'Point',
        coordinates: [longitude, latitude]
      },
      medicalInfo: medicalInfo || {},
      status: 'active',
      createdAt: new Date()
    });

    await incident.save();

    logger.info(`SOS created: ${incident._id} by user ${userId}`);

    res.status(201).json({
      success: true,
      data: {
        incidentId: incident._id,
        status: incident.status,
        createdAt: incident.createdAt
      }
    });
  } catch (error) {
    logger.error('Error creating SOS:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get SOS incident by ID
 */
exports.getSOSById = async (req, res) => {
  try {
    const { id } = req.params;
    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      });
    }

    res.status(200).json({
      success: true,
      data: incident
    });
  } catch (error) {
    logger.error('Error fetching SOS:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get all active SOS incidents
 */
exports.getAllActiveSOS = async (req, res) => {
  try {
    const incidents = await Incident.find({ status: 'active' })
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      count: incidents.length,
      data: incidents
    });
  } catch (error) {
    logger.error('Error fetching active SOS:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};
