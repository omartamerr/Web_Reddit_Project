const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  sendMessage,
  getConversation,
  getConversations,
} = require('../controllers/messageController');

router.post('/', protect, sendMessage);

router.get('/conversations', protect, getConversations);

router.get('/conversation/:userId', protect, getConversation);

module.exports = router;

