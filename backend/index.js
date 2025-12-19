const express = require('express');
const dotenv = require('dotenv').config();
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

const port = process.env.PORT || 5000;

connectDB();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors());

// Static file serving removed - all user uploads now use Cloudinary

// --- ROUTES ---
// This tells the server to use your authRoutes for any URL starting with /api/users
app.use('/api/users', require('./routes/authRoutes'));

// Communities routes
app.use('/api/communities', require('./routes/communityRoutes'));

// Posts routes
app.use('/api/posts', require('./routes/postRoutes'));

// Drafts routes
app.use('/api/drafts', require('./routes/draftRoutes'));

// Comments routes
app.use('/api/comments', require('./routes/commentRoutes'));

// Upload routes (Cloudinary)
app.use('/api/uploads', require('./routes/uploadRoutes'));

// Messages routes
app.use('/api/messages', require('./routes/messageRoutes'));

// Notifications routes
app.use('/api/notifications', require('./routes/notificationRoutes'));

// AI routes
app.use('/api/ai', require('./routes/aiRoutes'));

app.get('/', (req, res) => {
    res.send('API is running...');
});

app.listen(port, () => console.log(`Server started on port ${port}`));