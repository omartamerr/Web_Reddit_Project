const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { aiRateLimiter } = require('../middleware/rateLimiter');
const { summarizePostController } = require('../controllers/aiController');

router.post('/summarize', protect, aiRateLimiter, summarizePostController);

module.exports = router;


