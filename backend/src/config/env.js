// Setup files
// Centralized environment variables

require('dotenv').config();

module.exports = {
  // Server
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',

  // MongoDB
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/mobile-sos',

  // Redis
  REDIS_HOST: process.env.REDIS_HOST || 'localhost',
  REDIS_PORT: process.env.REDIS_PORT || 6379,
  REDIS_PASSWORD: process.env.REDIS_PASSWORD || undefined,

  // JWT
  JWT_SECRET: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',

  // H3 Settings
  H3_RESOLUTION: parseInt(process.env.H3_RESOLUTION || '9'),
  MAX_SEARCH_RING: parseInt(process.env.MAX_SEARCH_RING || '5'),

  // Timeouts
  ESCALATION_TIMEOUT_MS: parseInt(process.env.ESCALATION_TIMEOUT_MS || '900000'), // 15 min

  // CORS
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',

  // Firebase (optional)
  FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || '',
  FIREBASE_PRIVATE_KEY: process.env.FIREBASE_PRIVATE_KEY || '',
  FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL || ''
};
