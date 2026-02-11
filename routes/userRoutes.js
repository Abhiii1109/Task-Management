const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const verifyToken = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

/**
 * User Management Routes (Admin Only)
 */

// Get all users
router.get('/', verifyToken, roleMiddleware(['admin']), userController.getAllUsers);

// Delete user
router.post('/delete/:id', verifyToken, roleMiddleware(['admin']), userController.deleteUser);

// Toggle user role
router.post('/toggle-role/:id', verifyToken, roleMiddleware(['admin']), userController.toggleUserRole);

module.exports = router;
