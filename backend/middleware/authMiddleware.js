// Authentication middleware for protecting routes
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to protect routes - requires valid JWT token
// Returns 401 if token is missing or invalid
const protect = async (req, res, next) => {
  let token;

  // Extract token from Authorization header (format: "Bearer <token>")
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // Verify and decode the JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Fetch user from database and attach to request object (excluding password)
      req.user = await User.findById(decoded.id).select('-password');

      next(); // Continue to next middleware/route handler
    } catch (error) {
      console.log(error);
      res.status(401).json({ message: 'Not authorized' });
    }
  }

  // If no token found, return 401
  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Optional authentication - doesn't require token but sets req.user if valid token exists
// Useful for routes that work for both authenticated and unauthenticated users
const optionalProtect = async (req, res, next) => {
  let token;

  // Try to extract and verify token if present
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    } catch (error) {
      // If token is invalid, continue without setting user
      req.user = null;
    }
  }

  // Always continue to next middleware, regardless of token presence
  next();
};

module.exports = { protect, optionalProtect };