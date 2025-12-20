const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { aiRateLimiter } = require('../middleware/rateLimiter');
const { summarizePostController } = require('../controllers/aiController');

/**
 * @swagger
 * /ai/summarize:
 *   post:
 *     summary: Summarize a post using AI (Google Gemini)
 *     tags: [AI]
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
 *             properties:
 *               title:
 *                 type: string
 *                 example: My First Post
 *                 description: Post title
 *               content:
 *                 type: string
 *                 example: This is the full post content that will be summarized.
 *                 description: Post content (max 8000 characters combined with title)
 *     responses:
 *       200:
 *         description: Summary generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 summary:
 *                   type: string
 *                   example: |
 *                     • Main point one
 *                     • Main point two
 *                     • Main point three
 *       400:
 *         description: Invalid input or content too long
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Not authorized
 *       429:
 *         description: Rate limit exceeded (10 summaries per hour)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: AI service error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/summarize', protect, aiRateLimiter, summarizePostController);

module.exports = router;


