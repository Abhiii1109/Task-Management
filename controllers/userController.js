const User = require('../models/User');
const Task = require('../models/Task');

/**
 * User Management Controller (Admin Only)
 * Handles user CRUD operations and role management
 */

/**
 * Get All Users (Admin Only)
 */
exports.getAllUsers = async (req, res) => {
  try {
    // Get all users with task count
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    
    // Get task count for each user
    const usersWithTaskCount = await Promise.all(
      users.map(async (user) => {
        const taskCount = await Task.countDocuments({ createdBy: user._id });
        return {
          ...user.toObject(),
          taskCount
        };
      })
    );

    res.render('users', {
      user: req.user,
      users: usersWithTaskCount,
      currentPage: 'users',
      error: null,
      success: null
    });

  } catch (error) {
    console.error('Get users error:', error);
    res.render('users', {
      user: req.user,
      users: [],
      currentPage: 'users',
      error: 'Failed to load users',
      success: null
    });
  }
};

/**
 * Delete User (Admin Only)
 */
exports.deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    // Prevent admin from deleting themselves
    if (userId === req.user.id) {
      return res.redirect('/users?error=' + encodeURIComponent('You cannot delete your own account'));
    }

    // Delete user's tasks first
    await Task.deleteMany({ createdBy: userId });

    // Delete user
    await User.findByIdAndDelete(userId);

    res.redirect('/users?success=' + encodeURIComponent('User deleted successfully'));

  } catch (error) {
    console.error('Delete user error:', error);
    res.redirect('/users?error=' + encodeURIComponent('Failed to delete user'));
  }
};

/**
 * Toggle User Role (Admin Only)
 */
exports.toggleUserRole = async (req, res) => {
  try {
    const userId = req.params.id;

    // Prevent admin from changing their own role
    if (userId === req.user.id) {
      return res.redirect('/users?error=' + encodeURIComponent('You cannot change your own role'));
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.redirect('/users?error=' + encodeURIComponent('User not found'));
    }

    // Toggle role
    user.role = user.role === 'admin' ? 'user' : 'admin';
    await user.save();

    res.redirect('/users?success=' + encodeURIComponent(`User role changed to ${user.role}`));

  } catch (error) {
    console.error('Toggle role error:', error);
    res.redirect('/users?error=' + encodeURIComponent('Failed to change user role'));
  }
};

module.exports = exports;
