const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  clearAllNotifications,
} = require('../controllers/notificationController');

router.get('/', protect, getNotifications);
router.delete('/', protect, clearAllNotifications);

router.get('/unread-count', protect, getUnreadCount);

router.put('/:id/read', protect, markAsRead);

router.put('/read-all', protect, markAllAsRead);

module.exports = router;

