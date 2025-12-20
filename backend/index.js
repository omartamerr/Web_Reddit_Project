// Main server entry point
const express = require('express');
const dotenv = require('dotenv').config();
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const connectDB = require('./config/db');

const port = process.env.PORT || 5000;

// Connect to MongoDB database
connectDB();

// Initialize Express app
const app = express();

// Middleware setup
app.use(express.json()); // Parse JSON request bodies
app.use(express.urlencoded({ extended: false })); // Parse URL-encoded request bodies
// CORS configuration - allow requests from frontend (development and production)
app.use(cors({
  origin: process.env.FRONTEND_URL || '*', // Allow frontend URL or all origins in development
  credentials: true, // Allow cookies/credentials
}));

// Swagger API documentation endpoint
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Reddit Clone API Documentation',
}));

// API Routes
app.use('/api/users', require('./routes/authRoutes')); // User authentication and profile management
app.use('/api/communities', require('./routes/communityRoutes')); // Community CRUD operations
app.use('/api/posts', require('./routes/postRoutes')); // Post CRUD and voting
app.use('/api/drafts', require('./routes/draftRoutes')); // Draft post management
app.use('/api/comments', require('./routes/commentRoutes')); // Comment CRUD and voting
app.use('/api/uploads', require('./routes/uploadRoutes')); // Image uploads to Cloudinary
app.use('/api/messages', require('./routes/messageRoutes')); // Private messaging
app.use('/api/notifications', require('./routes/notificationRoutes')); // User notifications
app.use('/api/ai', require('./routes/aiRoutes')); // AI-powered features (summarization)

// Health check endpoint
app.get('/', (req, res) => {
    res.send('API is running...');
});

// Start server
app.listen(port, () => console.log(`Server started on port ${port}`));