const User = require('../models/User');
const jwt = require('jsonwebtoken');

/**
 * Generate JWT Token
 */
const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user._id, 
      role: user.role,
      username: user.username 
    },
    process.env.JWT_SECRET,
    { expiresIn: '1d' } // 1 day expiration for security
  );
};

/**
 * Render Register Page
 */
exports.getRegister = (req, res) => {
  res.render('register', { error: null, success: null });
};

/**
 * Handle User Registration
 */
exports.postRegister = async (req, res) => {
  try {
    const { username, email, password, confirmPassword } = req.body;

    // Validation
    if (!username || !email || !password || !confirmPassword) {
      return res.render('register', { 
        error: 'All fields are required.',
        success: null 
      });
    }

    if (password !== confirmPassword) {
      return res.render('register', { 
        error: 'Passwords do not match.',
        success: null 
      });
    }

    if (password.length < 6) {
      return res.render('register', { 
        error: 'Password must be at least 6 characters long.',
        success: null 
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.render('register', { 
        error: 'Username or email already exists.',
        success: null 
      });
    }

    // Create new user
    const user = new User({
      username,
      email,
      password,
      role: 'user' // Default role
    });

    await user.save();

    res.render('login', { 
      error: null,
      success: 'Registration successful! Please login.' 
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.render('register', { 
      error: 'Registration failed. Please try again.',
      success: null 
    });
  }
};

/**
 * Render Login Page
 */
exports.getLogin = (req, res) => {
  res.render('login', { error: null, success: null });
};

/**
 * Handle User Login
 */
exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.render('login', { 
        error: 'Email and password are required.',
        success: null 
      });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.render('login', { 
        error: 'Invalid email or password.',
        success: null 
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.render('login', { 
        error: 'Invalid email or password.',
        success: null 
      });
    }

    // Generate token
    const token = generateToken(user);

    // Set cookie with enhanced security
    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'strict', // CSRF protection
      maxAge: 24 * 60 * 60 * 1000, // 1 day
      secure: process.env.NODE_ENV === 'production'
    });

    // Redirect to dashboard
    res.redirect('/dashboard');

  } catch (error) {
    console.error('Login error:', error);
    res.render('login', { 
      error: 'Login failed. Please try again.',
      success: null 
    });
  }
};

/**
 * Handle User Logout
 */
exports.logout = (req, res) => {
  res.clearCookie('token');
  res.redirect('/login');
};
