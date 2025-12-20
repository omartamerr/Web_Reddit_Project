const express = require('express');
const router = express.Router();
const {
  createComment,
  getComments,
  deleteComment,
  upvoteComment,
  downvoteComment,
} = require('../controllers/commentController');
const { protect, optionalProtect } = require('../middleware/authMiddleware');

// Route for getting comments by author (query param) - must come before :postId
router.get('/', optionalProtect, getComments);

// Route for getting comments by post ID and creating comments
router.route('/:postId')
  .get(optionalProtect, getComments)
  .post(protect, createComment);

// Route for deleting comments
router.route('/:id')
  .delete(protect, deleteComment);

// Routes for voting on comments
router.route('/:id/upvote').put(protect, upvoteComment);
router.route('/:id/downvote').put(protect, downvoteComment);

module.exports = router;

