const User = require('../models/User');
const Task = require('../models/Task');
const Category = require('../models/Category');

/**
 * Dashboard Controller
 * Handles dashboard statistics and overview
 */

/**
 * Render Dashboard Page
 */
exports.getDashboard = async (req, res) => {
  try {
    let stats = {
      totalTasks: 0,
      completedTasks: 0,
      pendingTasks: 0,
      totalCategories: 0
    };

    if (req.user.role === 'admin') {
      // Admin sees all statistics
      stats.totalTasks = await Task.countDocuments();
      stats.completedTasks = await Task.countDocuments({ status: 'completed' });
      stats.pendingTasks = await Task.countDocuments({ status: 'pending' });
      stats.totalCategories = await Category.countDocuments();
    } else {
      // Regular user sees only their statistics
      stats.totalTasks = await Task.countDocuments({ createdBy: req.user.id });
      stats.completedTasks = await Task.countDocuments({ 
        createdBy: req.user.id, 
        status: 'completed' 
      });
      stats.pendingTasks = await Task.countDocuments({ 
        createdBy: req.user.id, 
        status: 'pending' 
      });
      stats.totalCategories = await Category.countDocuments();
    }

    // Get recent tasks
    let recentTasks;
    if (req.user.role === 'admin') {
      recentTasks = await Task.find()
        .populate('category', 'name')
        .populate('createdBy', 'username')
        .sort({ createdAt: -1 })
        .limit(5);
    } else {
      recentTasks = await Task.find({ createdBy: req.user.id })
        .populate('category', 'name')
        .sort({ createdAt: -1 })
        .limit(5);
    }

    res.render('dashboard', {
      user: req.user,
      stats,
      recentTasks,
      currentPage: 'dashboard'
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.render('dashboard', {
      user: req.user,
      stats: {
        totalTasks: 0,
        completedTasks: 0,
        pendingTasks: 0,
        totalCategories: 0
      },
      recentTasks: [],
      currentPage: 'dashboard'
    });
  }
};

/**
 * Get User Profile
 */
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    const taskCount = await Task.countDocuments({ createdBy: req.user.id });

    res.render('profile', {
      user: req.user,
      profile: user,
      taskCount,
      currentPage: 'profile',
      error: null,
      success: null
    });

  } catch (error) {
    console.error('Profile error:', error);
    res.redirect('/dashboard');
  }
};

/**
 * Update Password
 */
exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.redirect('/profile?error=' + encodeURIComponent('All fields are required'));
    }

    if (newPassword !== confirmPassword) {
      return res.redirect('/profile?error=' + encodeURIComponent('New passwords do not match'));
    }

    if (newPassword.length < 6) {
      return res.redirect('/profile?error=' + encodeURIComponent('Password must be at least 6 characters'));
    }

    // Find user
    const user = await User.findById(req.user.id);
    
    // Verify current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.redirect('/profile?error=' + encodeURIComponent('Current password is incorrect'));
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.redirect('/profile?success=' + encodeURIComponent('Password updated successfully'));

  } catch (error) {
    console.error('Update password error:', error);
    res.redirect('/profile?error=' + encodeURIComponent('Failed to update password'));
  }
};

module.exports = exports;
