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

/**
 * @swagger
 * /posts:
 *   get:
 *     summary: Get all posts
 *     tags: [Posts]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [new, hot, best]
 *           default: new
 *         description: Sort order
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 25
 *         description: Number of posts to return
 *       - in: query
 *         name: community
 *         schema:
 *           type: string
 *         description: Filter by community name
 *       - in: query
 *         name: author
 *         schema:
 *           type: string
 *         description: Filter by author username
 *     responses:
 *       200:
 *         description: List of posts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   title:
 *                     type: string
 *                   content:
 *                     type: string
 *                   subreddit:
 *                     type: string
 *                   author:
 *                     type: string
 *                   upvotes:
 *                     type: integer
 *                   downvotes:
 *                     type: integer
 *                   userUpvoted:
 *                     type: boolean
 *                   userDownvoted:
 *                     type: boolean
 *                   comments:
 *                     type: integer
 *                   createdAt:
 *                     type: string
 *                   image:
 *                     type: string
 *   post:
 *     summary: Create a new post
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - content
 *               - community
 *             properties:
 *               title:
 *                 type: string
 *                 example: My First Post
 *               content:
 *                 type: string
 *                 example: This is the post content
 *               community:
 *                 type: string
 *                 example: programming
 *               image:
 *                 type: object
 *                 properties:
 *                   url:
 *                     type: string
 *                   publicId:
 *                     type: string
 *               flair:
 *                 type: string
 *                 example: Discussion
 *     responses:
 *       201:
 *         description: Post created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Post'
 *       400:
 *         description: Invalid data or community not found
 *       401:
 *         description: Not authorized
 */
router.route('/').get(optionalProtect, getPosts);
router.route('/').post(protect, createPost);

/**
 * @swagger
 * /posts/{id}:
 *   get:
 *     summary: Get a post by ID
 *     tags: [Posts]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Post ID
 *     responses:
 *       200:
 *         description: Post details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Post'
 *       404:
 *         description: Post not found
 *   delete:
 *     summary: Delete a post
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Post ID
 *     responses:
 *       200:
 *         description: Post deleted successfully
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Not authorized to delete this post
 *       404:
 *         description: Post not found
 */
router.route('/:id').get(optionalProtect, getPost);
router.route('/:id').delete(protect, deletePost);

/**
 * @swagger
 * /posts/{id}/upvote:
 *   put:
 *     summary: Upvote a post
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Post ID
 *     responses:
 *       200:
 *         description: Post upvoted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 upvotes:
 *                   type: integer
 *                 downvotes:
 *                   type: integer
 *       401:
 *         description: Not authorized
 *       404:
 *         description: Post not found
 */
router.route('/:id/upvote').put(protect, upvotePost);

/**
 * @swagger
 * /posts/{id}/downvote:
 *   put:
 *     summary: Downvote a post
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Post ID
 *     responses:
 *       200:
 *         description: Post downvoted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 upvotes:
 *                   type: integer
 *                 downvotes:
 *                   type: integer
 *       401:
 *         description: Not authorized
 *       404:
 *         description: Post not found
 */
router.route('/:id/downvote').put(protect, downvotePost);

module.exports = router;

