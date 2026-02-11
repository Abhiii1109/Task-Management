/**
 * Middleware to check user role
 * Allows access based on role requirements
 */
const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    try {
      // Check if user exists (should be set by verifyToken middleware)
      if (!req.user) {
        return res.status(401).render('login', { 
          error: 'Authentication required.',
          success: null 
        });
      }

      // Check if user role is allowed
      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).render('error', { 
          message: 'Access forbidden. You do not have permission to access this resource.',
          user: req.user
        });
      }

      next();
    } catch (error) {
      console.error('Role middleware error:', error);
      return res.status(500).render('error', { 
        message: 'Server error occurred.',
        user: req.user
      });
    }
  };
};

module.exports = roleMiddleware;
