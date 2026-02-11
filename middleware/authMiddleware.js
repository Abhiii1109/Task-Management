const jwt = require('jsonwebtoken');

/**
 * Middleware to verify JWT token from cookies
 * Attaches user information to req.user
 */
const verifyToken = (req, res, next) => {
  try {
    // Get token from cookies
    const token = req.cookies.token;

    // Check if token exists
    if (!token) {
      return res.status(401).render('login', { 
        error: 'Access denied. Please login first.',
        success: null 
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Attach user info to request
    req.user = {
      id: decoded.id,
      role: decoded.role,
      username: decoded.username
    };

    next();
  } catch (error) {
    console.error('Token verification error:', error);
    res.clearCookie('token');
    return res.status(401).render('login', { 
      error: 'Invalid or expired token. Please login again.',
      success: null 
    });
  }
};

module.exports = verifyToken;
