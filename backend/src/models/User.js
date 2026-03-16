// Mongoose Schema definitions
// User model for permanent storage

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['victim', 'helper', 'both'],
    default: 'both'
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: [0, 0]
    }
  },
  h3Index: {
    type: String,
    index: true // Index for fast proximity searches
  },
  medicalInfo: {
    bloodType: String,
    allergies: [String],
    conditions: [String],
    emergencyContact: {
      name: String,
      phone: String,
      relationship: String
    }
  },
  fcmToken: {
    type: String // For push notifications
  },
  lastLocationUpdate: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create geospatial index
userSchema.index({ location: '2dsphere' });

// Update timestamp on save
userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('User', userSchema);
