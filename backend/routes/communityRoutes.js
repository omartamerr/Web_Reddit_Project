const express = require('express');
const router = express.Router();
const { createCommunity, getCommunities, joinCommunity, getCommunityById } = require('../controllers/communityController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .get(getCommunities)
  .post(protect, createCommunity);

router.put('/:id/join', protect, joinCommunity);

router.get('/:id', getCommunityById);

module.exports = router;