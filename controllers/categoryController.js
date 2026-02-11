const Category = require('../models/Category');

/**
 * Get All Categories (Admin only)
 */
exports.getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find()
      .populate('createdBy', 'username email')
      .sort({ createdAt: -1 });

    res.render('categoryList', { 
      categories, 
      user: req.user,
      error: null,
      success: null
    });

  } catch (error) {
    console.error('Get categories error:', error);
    res.render('categoryList', { 
      categories: [], 
      user: req.user,
      error: 'Failed to load categories.',
      success: null
    });
  }
};

/**
 * Render Add Category Form (Admin only)
 */
exports.getAddCategoryForm = (req, res) => {
  res.render('categoryForm', { 
    category: null, 
    user: req.user,
    error: null,
    success: null
  });
};

/**
 * Create New Category (Admin only)
 */
exports.createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    // Validation
    if (!name || name.trim() === '') {
      return res.render('categoryForm', { 
        category: null, 
        user: req.user,
        error: 'Category name is required.',
        success: null
      });
    }

    // Check if category already exists
    const existingCategory = await Category.findOne({ name: name.trim() });
    if (existingCategory) {
      return res.render('categoryForm', { 
        category: null, 
        user: req.user,
        error: 'Category already exists.',
        success: null
      });
    }

    // Create category
    const category = new Category({
      name: name.trim(),
      createdBy: req.user.id
    });

    await category.save();
    res.redirect('/categories');

  } catch (error) {
    console.error('Create category error:', error);
    res.render('categoryForm', { 
      category: null, 
      user: req.user,
      error: 'Failed to create category.',
      success: null
    });
  }
};

/**
 * Delete Category (Admin only)
 */
exports.deleteCategory = async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.redirect('/categories');
  } catch (error) {
    console.error('Delete category error:', error);
    res.redirect('/categories');
  }
};
