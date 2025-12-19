const express = require('express');
const router = express.Router();
const { createCommunity, getCommunities, getCommunity, joinCommunity, updateCommunity, requestToPost, approvePostRequest, declinePostRequest, deleteCommunity } = require('../controllers/communityController');
const { protect, optionalProtect } = require('../middleware/authMiddleware');

// Route to get all communities (Public, but optionally protected to include members)
// Create one (Private/Protected)
router.route('/').get(optionalProtect, getCommunities).post(protect, createCommunity);

// Route to get a single community by name
router.route('/:name').get(getCommunity).put(protect, updateCommunity).delete(protect, deleteCommunity);

// Route to join/leave a community
router.route('/:name/join').put(protect, joinCommunity);

// Route to request to post in restricted community
router.route('/:name/request-post').post(protect, requestToPost);

// Routes to approve/decline post requests
router.route('/:name/approve-post/:userId').put(protect, approvePostRequest);
router.route('/:name/decline-post/:userId').put(protect, declinePostRequest);

module.exports = router;
