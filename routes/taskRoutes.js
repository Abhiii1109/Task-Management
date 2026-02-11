const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const verifyToken = require('../middleware/authMiddleware');

/**
 * Task Routes (All protected by authentication)
 */

// Get all tasks (based on user role)
router.get('/', verifyToken, taskController.getAllTasks);

// Add task routes
router.get('/add', verifyToken, taskController.getAddTaskForm);
router.post('/add', verifyToken, taskController.createTask);

// Edit task routes
router.get('/edit/:id', verifyToken, taskController.getEditTaskForm);
router.post('/edit/:id', verifyToken, taskController.updateTask);

// Delete task route
router.post('/delete/:id', verifyToken, taskController.deleteTask);

// Toggle task status route
router.post('/toggle/:id', verifyToken, taskController.toggleTaskStatus);

module.exports = router;
