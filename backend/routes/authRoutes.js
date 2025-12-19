const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');
const { updateUserProfile, searchUsers, deleteUserAccount } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.put('/profile', protect, updateUserProfile);
router.get('/search', searchUsers); // Search users by username
router.delete('/account', protect, deleteUserAccount); // Delete user account

module.exports = router;
