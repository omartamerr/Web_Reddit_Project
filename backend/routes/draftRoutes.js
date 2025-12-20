const express = require('express');
const router = express.Router();
const {
  createDraft,
  getDrafts,
  getDraft,
  deleteDraft,
} = require('../controllers/draftController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getDrafts)
  .post(protect, createDraft);

router.route('/:id')
  .get(protect, getDraft)
  .delete(protect, deleteDraft);

module.exports = router;

