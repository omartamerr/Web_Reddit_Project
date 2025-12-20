const express = require('express');
const router = express.Router();
const { createCommunity, getCommunities, getCommunity, joinCommunity, updateCommunity, requestToPost, approvePostRequest, declinePostRequest, deleteCommunity } = require('../controllers/communityController');
const { protect, optionalProtect } = require('../middleware/authMiddleware');

/**
 * @swagger
 * /communities:
 *   get:
 *     summary: Get all communities
 *     tags: [Communities]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search communities by name
 *     responses:
 *       200:
 *         description: List of communities
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Community'
 *   post:
 *     summary: Create a new community
 *     tags: [Communities]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *             properties:
 *               name:
 *                 type: string
 *                 example: programming
 *                 maxLength: 21
 *               description:
 *                 type: string
 *                 example: A community for programmers
 *               restricted:
 *                 type: boolean
 *                 example: false
 *               banner:
 *                 type: object
 *                 properties:
 *                   url:
 *                     type: string
 *                   publicId:
 *                     type: string
 *               icon:
 *                 type: object
 *                 properties:
 *                   url:
 *                     type: string
 *                   publicId:
 *                     type: string
 *     responses:
 *       201:
 *         description: Community created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Community'
 *       400:
 *         description: Community already exists or invalid data
 *       401:
 *         description: Not authorized
 */
router.route('/').get(optionalProtect, getCommunities).post(protect, createCommunity);

/**
 * @swagger
 * /communities/{name}:
 *   get:
 *     summary: Get a community by name
 *     tags: [Communities]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         description: Community name
 *         example: programming
 *     responses:
 *       200:
 *         description: Community details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Community'
 *       404:
 *         description: Community not found
 *   put:
 *     summary: Update a community
 *     tags: [Communities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         description: Community name
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               description:
 *                 type: string
 *               restricted:
 *                 type: boolean
 *               banner:
 *                 type: object
 *               icon:
 *                 type: object
 *     responses:
 *       200:
 *         description: Community updated successfully
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Not authorized to update this community
 *       404:
 *         description: Community not found
 *   delete:
 *     summary: Delete a community
 *     tags: [Communities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         description: Community name
 *     responses:
 *       200:
 *         description: Community deleted successfully
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Not authorized to delete this community
 *       404:
 *         description: Community not found
 */
router.route('/:name').get(getCommunity).put(protect, updateCommunity).delete(protect, deleteCommunity);

/**
 * @swagger
 * /communities/{name}/join:
 *   put:
 *     summary: Join or leave a community
 *     tags: [Communities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         description: Community name
 *     responses:
 *       200:
 *         description: Successfully joined/left community
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 joined:
 *                   type: boolean
 *       401:
 *         description: Not authorized
 *       404:
 *         description: Community not found
 */
router.route('/:name/join').put(protect, joinCommunity);

/**
 * @swagger
 * /communities/{name}/request-post:
 *   post:
 *     summary: Request to post in a restricted community
 *     tags: [Communities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         description: Community name
 *     responses:
 *       200:
 *         description: Post request submitted successfully
 *       400:
 *         description: Request already exists or community is not restricted
 *       401:
 *         description: Not authorized
 *       404:
 *         description: Community not found
 */
router.route('/:name/request-post').post(protect, requestToPost);

/**
 * @swagger
 * /communities/{name}/approve-post/{userId}:
 *   put:
 *     summary: Approve a post request for a restricted community
 *     tags: [Communities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         description: Community name
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID to approve
 *     responses:
 *       200:
 *         description: Post request approved successfully
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Not authorized to approve requests
 *       404:
 *         description: Community or request not found
 */
router.route('/:name/approve-post/:userId').put(protect, approvePostRequest);

/**
 * @swagger
 * /communities/{name}/decline-post/{userId}:
 *   put:
 *     summary: Decline a post request for a restricted community
 *     tags: [Communities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         description: Community name
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID to decline
 *     responses:
 *       200:
 *         description: Post request declined successfully
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Not authorized to decline requests
 *       404:
 *         description: Community or request not found
 */
router.route('/:name/decline-post/:userId').put(protect, declinePostRequest);

module.exports = router;