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

/**
 * @swagger
 * /comments:
 *   get:
 *     summary: Get comments by author (query parameter)
 *     tags: [Comments]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: author
 *         schema:
 *           type: string
 *         description: Filter by author username
 *     responses:
 *       200:
 *         description: List of comments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Comment'
 */
router.get('/', optionalProtect, getComments);

/**
 * @swagger
 * /comments/{postId}:
 *   get:
 *     summary: Get comments for a post
 *     tags: [Comments]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: Post ID
 *     responses:
 *       200:
 *         description: List of comments for the post
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Comment'
 *   post:
 *     summary: Create a new comment
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: Post ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 example: This is a comment
 *               parentComment:
 *                 type: string
 *                 description: Parent comment ID for nested comments
 *                 example: null
 *               image:
 *                 type: object
 *                 properties:
 *                   url:
 *                     type: string
 *                   publicId:
 *                     type: string
 *     responses:
 *       201:
 *         description: Comment created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Comment'
 *       400:
 *         description: Invalid data
 *       401:
 *         description: Not authorized
 *       404:
 *         description: Post not found
 */
router.route('/:postId')
  .get(optionalProtect, getComments)
  .post(protect, createComment);

/**
 * @swagger
 * /comments/{id}:
 *   delete:
 *     summary: Delete a comment
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Comment ID
 *     responses:
 *       200:
 *         description: Comment deleted successfully
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Not authorized to delete this comment
 *       404:
 *         description: Comment not found
 */
router.route('/:id')
  .delete(protect, deleteComment);

/**
 * @swagger
 * /comments/{id}/upvote:
 *   put:
 *     summary: Upvote a comment
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Comment ID
 *     responses:
 *       200:
 *         description: Comment upvoted successfully
 *       401:
 *         description: Not authorized
 *       404:
 *         description: Comment not found
 */
router.route('/:id/upvote').put(protect, upvoteComment);

/**
 * @swagger
 * /comments/{id}/downvote:
 *   put:
 *     summary: Downvote a comment
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Comment ID
 *     responses:
 *       200:
 *         description: Comment downvoted successfully
 *       401:
 *         description: Not authorized
 *       404:
 *         description: Comment not found
 */
router.route('/:id/downvote').put(protect, downvoteComment);

module.exports = router;

