const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const verifyToken = require('../middleware/authMiddleware');

/**
 * Dashboard Routes (Protected)
 */

// Dashboard page
router.get('/', verifyToken, dashboardController.getDashboard);

// Profile routes
router.get('/profile', verifyToken, dashboardController.getProfile);
router.post('/profile/password', verifyToken, dashboardController.updatePassword);

module.exports = router;
