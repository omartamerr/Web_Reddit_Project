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

router.get('/', optionalProtect, getComments);

router.route('/:postId')
  .get(optionalProtect, getComments)
  .post(protect, createComment);

router.route('/:id')
  .delete(protect, deleteComment);

router.route('/:id/upvote').put(protect, upvoteComment);

router.route('/:id/downvote').put(protect, downvoteComment);

module.exports = router;

