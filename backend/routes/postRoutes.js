const express = require('express');
const router = express.Router();
const { createPost, getPosts, upvotePost, downvotePost, getCommunityPosts } = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');


// Anyone can see posts (GET), but only logged in users can create (POST)
router.route('/')
  .get(getPosts)
  .post(protect, createPost);

router.put('/:id/upvote', protect, upvotePost);
router.put('/:id/downvote', protect, downvotePost);  
router.get('/community/:communityId', getCommunityPosts);

module.exports = router;