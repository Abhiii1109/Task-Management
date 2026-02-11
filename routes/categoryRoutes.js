const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const verifyToken = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

/**
 * Category Routes (Admin only)
 */

// Get all categories
router.get('/', verifyToken, roleMiddleware(['admin']), categoryController.getAllCategories);

// Add category routes
router.get('/add', verifyToken, roleMiddleware(['admin']), categoryController.getAddCategoryForm);
router.post('/add', verifyToken, roleMiddleware(['admin']), categoryController.createCategory);

// Delete category route
router.post('/delete/:id', verifyToken, roleMiddleware(['admin']), categoryController.deleteCategory);

module.exports = router;
