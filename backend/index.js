const express = require('express');
const dotenv = require('dotenv').config();
const cors = require('cors');
const connectDB = require('./config/db');

const port = process.env.PORT || 5000;

connectDB();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors());

// --- ROUTES ---
// This tells the server to use your authRoutes for any URL starting with /api/users
app.use('/api/users', require('./routes/authRoutes'));

// ADD THIS LINE:
app.use('/api/communities', require('./routes/communityRoutes'));

app.get('/', (req, res) => {
    res.send('API is running...');
});

app.listen(port, () => console.log(`Server started on port ${port}`));