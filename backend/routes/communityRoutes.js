const express = require('express');
const router = express.Router();
const { createCommunity, getCommunities, getCommunity, joinCommunity, updateCommunity, requestToPost, approvePostRequest, declinePostRequest, deleteCommunity } = require('../controllers/communityController');
const { protect, optionalProtect } = require('../middleware/authMiddleware');

router.route('/').get(optionalProtect, getCommunities).post(protect, createCommunity);

router.route('/:name').get(getCommunity).put(protect, updateCommunity).delete(protect, deleteCommunity);

router.route('/:name/join').put(protect, joinCommunity);

router.route('/:name/request-post').post(protect, requestToPost);

router.route('/:name/approve-post/:userId').put(protect, approvePostRequest);

router.route('/:name/decline-post/:userId').put(protect, declinePostRequest);

module.exports = router;