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

router.route('/').get(optionalProtect, getPosts);
router.route('/').post(protect, createPost);

router.route('/:id').get(optionalProtect, getPost);
router.route('/:id').delete(protect, deletePost);

router.route('/:id/upvote').put(protect, upvotePost);

router.route('/:id/downvote').put(protect, downvotePost);

module.exports = router;

