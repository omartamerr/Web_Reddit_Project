const express = require('express');
const router = express.Router();
const {
  createDraft,
  getDrafts,
  getDraft,
  deleteDraft,
} = require('../controllers/draftController');
const { protect } = require('../middleware/authMiddleware');

/**
 * @swagger
 * /drafts:
 *   get:
 *     summary: Get all drafts for the current user
 *     tags: [Drafts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's drafts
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
 *                   image:
 *                     type: object
 *                   community:
 *                     type: string
 *                   createdAt:
 *                     type: string
 *       401:
 *         description: Not authorized
 *   post:
 *     summary: Create or update a draft
 *     tags: [Drafts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               image:
 *                 type: object
 *               community:
 *                 type: string
 *               draftId:
 *                 type: string
 *                 description: Draft ID to update (if updating existing draft)
 *     responses:
 *       201:
 *         description: Draft created/updated successfully
 *       400:
 *         description: Invalid data
 *       401:
 *         description: Not authorized
 */
router.route('/')
  .get(protect, getDrafts)
  .post(protect, createDraft);

/**
 * @swagger
 * /drafts/{id}:
 *   get:
 *     summary: Get a draft by ID
 *     tags: [Drafts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Draft ID
 *     responses:
 *       200:
 *         description: Draft details
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Not authorized to access this draft
 *       404:
 *         description: Draft not found
 *   delete:
 *     summary: Delete a draft
 *     tags: [Drafts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Draft ID
 *     responses:
 *       200:
 *         description: Draft deleted successfully
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Not authorized to delete this draft
 *       404:
 *         description: Draft not found
 */
router.route('/:id')
  .get(protect, getDraft)
  .delete(protect, deleteDraft);

module.exports = router;

