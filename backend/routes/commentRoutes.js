const express = require('express');
const router = express.Router();
const { createComment, getPostComments } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

// Route: /api/comments/:postId
// GET: Anyone can read comments
// POST: Only logged-in users can write comments
router.route('/:postId')
  .get(getPostComments)
  .post(protect, createComment);

module.exports = router;