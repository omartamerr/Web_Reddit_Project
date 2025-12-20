const express = require('express');
const router = express.Router();
const {
  getPosts,
  getPost,
  createPost,
  upvotePost,
  downvotePost,
  deletePost,
} = require('../controllers/postController');
const { protect, optionalProtect } = require('../middleware/authMiddleware');

// Public routes (with optional auth to get vote status)
router.route('/').get(optionalProtect, getPosts);
router.route('/:id').get(optionalProtect, getPost);

// Protected routes
router.route('/').post(protect, createPost);
router.route('/:id/upvote').put(protect, upvotePost);
router.route('/:id/downvote').put(protect, downvotePost);
router.route('/:id').delete(protect, deletePost);

module.exports = router;

