const Task = require('../models/Task');
const User = require('../models/User');
const Category = require('../models/Category');

/**
 * Get All Tasks (based on user role)
 * With Search, Filter, Sort, and Pagination
 * Regular users see only their tasks
 * Admins see all tasks
 */
exports.getAllTasks = async (req, res) => {
  try {
    // Get query parameters
    const search = req.query.search || '';
    const status = req.query.status || 'all';
    const category = req.query.category || 'all';
    const sort = req.query.sort || 'newest';
    const page = parseInt(req.query.page) || 1;
    const limit = 5; // Tasks per page

    // Build query
    let query = {};
    
    // Role-based filtering
    if (req.user.role !== 'admin') {
      query.createdBy = req.user.id;
    }

    // Search by title
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    // Filter by status
    if (status && status !== 'all') {
      query.status = status;
    }

    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }

    // Sort options
    let sortOption = {};
    switch (sort) {
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      case 'completed':
        sortOption = { status: -1, createdAt: -1 };
        break;
      case 'newest':
      default:
        sortOption = { createdAt: -1 };
    }

    // Get total count for pagination
    const totalTasks = await Task.countDocuments(query);
    const totalPages = Math.ceil(totalTasks / limit);

    // Get tasks with pagination
    const tasks = await Task.find(query)
      .populate('category', 'name')
      .populate('createdBy', 'username email')
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(limit);

    // Get all categories for filter dropdown
    const categories = await Category.find();

    res.render('taskList', {
      tasks,
      categories,
      user: req.user,
      currentPage: 'tasks',
      // Pagination
      pagination: {
        current: page,
        total: totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      },
      // Filters
      filters: {
        search,
        status,
        category,
        sort
      },
      error: null,
      success: null
    });

  } catch (error) {
    console.error('Get tasks error:', error);
    res.render('taskList', {
      tasks: [],
      categories: [],
      user: req.user,
      currentPage: 'tasks',
      pagination: {
        current: 1,
        total: 1,
        hasNext: false,
        hasPrev: false
      },
      filters: {
        search: '',
        status: 'all',
        category: 'all',
        sort: 'newest'
      },
      error: 'Failed to load tasks.',
      success: null
    });
  }
};

/**
 * Render Add Task Form
 */
exports.getAddTaskForm = async (req, res) => {
  try {
    const categories = await Category.find();
    res.render('taskForm', { 
      task: null, 
      categories,
      user: req.user,
      error: null,
      success: null
    });
  } catch (error) {
    console.error('Get add task form error:', error);
    res.render('taskForm', { 
      task: null, 
      categories: [],
      user: req.user,
      error: 'Failed to load form.',
      success: null
    });
  }
};

/**
 * Create New Task
 */
exports.createTask = async (req, res) => {
  try {
    const { title, description, category } = req.body;

    // Validation
    if (!title || title.trim() === '') {
      const categories = await Category.find();
      return res.render('taskForm', { 
        task: null, 
        categories,
        user: req.user,
        error: 'Task title is required.',
        success: null
      });
    }

    // Create task
    const task = new Task({
      title: title.trim(),
      description: description ? description.trim() : '',
      category: category || null,
      createdBy: req.user.id,
      status: 'pending'
    });

    await task.save();

    // Add task to user's tasks array
    await User.findByIdAndUpdate(req.user.id, {
      $push: { tasks: task._id }
    });

    res.redirect('/tasks');

  } catch (error) {
    console.error('Create task error:', error);
    const categories = await Category.find();
    res.render('taskForm', { 
      task: null, 
      categories,
      user: req.user,
      error: 'Failed to create task.',
      success: null
    });
  }
};

/**
 * Render Edit Task Form
 */
exports.getEditTaskForm = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('category');
    
    if (!task) {
      return res.redirect('/tasks');
    }

    // Check permission: user can only edit their own tasks, admin can edit all
    if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user.id) {
      return res.status(403).render('error', { 
        message: 'You do not have permission to edit this task.',
        user: req.user
      });
    }

    const categories = await Category.find();
    res.render('taskForm', { 
      task, 
      categories,
      user: req.user,
      error: null,
      success: null
    });

  } catch (error) {
    console.error('Get edit task form error:', error);
    res.redirect('/tasks');
  }
};

/**
 * Update Task
 */
exports.updateTask = async (req, res) => {
  try {
    const { title, description, category, status } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.redirect('/tasks');
    }

    // Check permission
    if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user.id) {
      return res.status(403).render('error', { 
        message: 'You do not have permission to update this task.',
        user: req.user
      });
    }

    // Validation
    if (!title || title.trim() === '') {
      const categories = await Category.find();
      return res.render('taskForm', { 
        task, 
        categories,
        user: req.user,
        error: 'Task title is required.',
        success: null
      });
    }

    // Update task
    task.title = title.trim();
    task.description = description ? description.trim() : '';
    task.category = category || null;
    task.status = status || 'pending';

    await task.save();
    res.redirect('/tasks');

  } catch (error) {
    console.error('Update task error:', error);
    res.redirect('/tasks');
  }
};

/**
 * Delete Task
 */
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.redirect('/tasks');
    }

    // Check permission
    if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user.id) {
      return res.status(403).render('error', { 
        message: 'You do not have permission to delete this task.',
        user: req.user
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    // Remove task from user's tasks array
    await User.findByIdAndUpdate(task.createdBy, {
      $pull: { tasks: task._id }
    });

    res.redirect('/tasks');

  } catch (error) {
    console.error('Delete task error:', error);
    res.redirect('/tasks');
  }
};

/**
 * Toggle Task Status (pending <-> completed)
 */
exports.toggleTaskStatus = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.redirect('/tasks');
    }

    // Check permission
    if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user.id) {
      return res.status(403).render('error', { 
        message: 'You do not have permission to update this task.',
        user: req.user
      });
    }

    // Toggle status
    task.status = task.status === 'pending' ? 'completed' : 'pending';
    await task.save();

    res.redirect('/tasks');

  } catch (error) {
    console.error('Toggle task status error:', error);
    res.redirect('/tasks');
  }
};
