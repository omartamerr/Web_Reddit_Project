const express = require('express');
const router = express.Router();
const { createCommunity, getCommunities } = require('../controllers/communityController');
const { protect } = require('../middleware/authMiddleware');

// Route to get all communities (Public) and Create one (Private/Protected)
router.route('/').get(getCommunities).post(protect, createCommunity);

module.exports = router;