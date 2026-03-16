// LAYER 1: Authentication Routes
// Defines all authentication-related endpoints

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

/**
 * @route   POST /api/auth/signup
 * @desc    Register a new user
 * @access  Public
 */
router.post('/signup', authController.signup);

/**
 * @route   POST /api/auth/login
 * @desc    Login user and return JWT
 * @access  Public
 */
router.post('/login', authController.login);

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token using refresh token
 * @access  Public
 */
router.post('/refresh', authController.refreshToken);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user and invalidate refresh token
 * @access  Public
 */
router.post('/logout', authController.logout);

/**
 * @route   POST /api/auth/verify-email
 * @desc    Verify user email (placeholder)
 * @access  Public
 */
router.post('/verify-email', authController.verifyEmail);

/**
 * @route   POST /api/auth/request-password-reset
 * @desc    Request password reset email (placeholder)
 * @access  Public
 */
router.post('/request-password-reset', authController.requestPasswordReset);

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password with token (placeholder)
 * @access  Public
 */
router.post('/reset-password', authController.resetPassword);

module.exports = router;
