// LAYER 1: The HTTP REST API
// Defines endpoints (e.g., POST /api/sos)

const express = require('express');
const sosController = require('../controllers/sosController');

const router = express.Router();

// POST /api/sos - Create a new SOS incident
router.post('/sos', sosController.createSOS);

// GET /api/sos/:id - Get SOS incident details
router.get('/sos/:id', sosController.getSOSById);

// GET /api/sos - Get all active SOS incidents
router.get('/sos', sosController.getAllActiveSOS);

module.exports = router;
