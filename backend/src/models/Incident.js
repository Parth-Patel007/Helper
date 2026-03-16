// Mongoose Schema definitions
// Incident model for permanent storage

const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'resolved', 'escalated', 'cancelled'],
    default: 'active',
    index: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true,
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  medicalInfo: {
    bloodType: String,
    allergies: [String],
    conditions: [String],
    notes: String
  },
  assignedHelpers: [{
    helperId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    assignedAt: {
      type: Date,
      default: Date.now
    },
    distance: Number, // Distance in meters
    status: {
      type: String,
      enum: ['assigned', 'accepted', 'declined', 'arrived'],
      default: 'assigned'
    }
  }],
  searchRing: {
    type: Number,
    default: 1 // Current H3 k-ring level
  },
  escalatedAt: {
    type: Date
  },
  resolvedAt: {
    type: Date
  },
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create geospatial index
incidentSchema.index({ location: '2dsphere' });

// Compound index for active incidents
incidentSchema.index({ status: 1, createdAt: -1 });

// Update timestamp on save
incidentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Incident', incidentSchema);
