const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  sendMessage,
  getConversation,
  getConversations,
} = require('../controllers/messageController');

/**
 * @swagger
 * /messages:
 *   post:
 *     summary: Send a message
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - recipientId
 *               - content
 *             properties:
 *               recipientId:
 *                 type: string
 *                 description: Recipient user ID
 *               content:
 *                 type: string
 *                 example: Hello, how are you?
 *     responses:
 *       201:
 *         description: Message sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                 sender:
 *                   type: object
 *                 recipient:
 *                   type: object
 *                 content:
 *                   type: string
 *                 createdAt:
 *                   type: string
 *       400:
 *         description: Invalid data or cannot send to yourself
 *       401:
 *         description: Not authorized
 *       404:
 *         description: Recipient not found
 */
router.post('/', protect, sendMessage);

/**
 * @swagger
 * /messages/conversations:
 *   get:
 *     summary: Get all conversations for the current user
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of conversations
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   userId:
 *                     type: string
 *                   username:
 *                     type: string
 *                   avatar:
 *                     type: object
 *                   lastMessage:
 *                     type: object
 *                   unreadCount:
 *                     type: integer
 *       401:
 *         description: Not authorized
 */
router.get('/conversations', protect, getConversations);

/**
 * @swagger
 * /messages/conversation/{userId}:
 *   get:
 *     summary: Get conversation with a specific user
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID to get conversation with
 *     responses:
 *       200:
 *         description: Conversation messages
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   sender:
 *                     type: object
 *                   recipient:
 *                     type: object
 *                   content:
 *                     type: string
 *                   createdAt:
 *                     type: string
 *       401:
 *         description: Not authorized
 *       404:
 *         description: User not found
 */
router.get('/conversation/:userId', protect, getConversation);

module.exports = router;

