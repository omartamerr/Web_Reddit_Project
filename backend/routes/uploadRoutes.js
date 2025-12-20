const express = require('express');
const router = express.Router();
const {
  uploadPostImage,
  uploadAvatar,
  uploadCommunityIcon,
  uploadCommunityBanner,
} = require('../middleware/cloudinaryUpload');
const { protect } = require('../middleware/authMiddleware');
const User = require('../models/User');

// Helper function to format Cloudinary response
const formatCloudinaryResponse = (result) => {
  // multer-storage-cloudinary returns the file object with Cloudinary data
  // The structure can vary: result.secure_url, result.url, or result.path
  // Also check nested structure: result.cloudinary?.secure_url
  const url = result.secure_url || result.url || result.path || 
               (result.cloudinary && result.cloudinary.secure_url) || null;
  const publicId = result.public_id || 
                   (result.cloudinary && result.cloudinary.public_id) || null;
  
  console.log('Formatting Cloudinary response - Full result keys:', Object.keys(result));
  console.log('Formatting Cloudinary response:', {
    hasSecureUrl: !!result.secure_url,
    hasUrl: !!result.url,
    hasPath: !!result.path,
    hasCloudinary: !!result.cloudinary,
    extractedUrl: url,
    extractedPublicId: publicId,
    resultType: typeof result
  });

  if (!url) {
    console.error('⚠️  WARNING: No URL found in Cloudinary response!', result);
  }

  return {
    url: url,
    publicId: publicId,
    width: result.width || (result.cloudinary && result.cloudinary.width) || null,
    height: result.height || (result.cloudinary && result.cloudinary.height) || null,
    format: result.format || (result.cloudinary && result.cloudinary.format) || null,
  };
};

/**
 * @swagger
 * /uploads/post-image:
 *   post:
 *     summary: Upload a post image
 *     tags: [Uploads]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Image file (max 5MB)
 *     responses:
 *       200:
 *         description: Image uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 *                 publicId:
 *                   type: string
 *                 width:
 *                   type: integer
 *                 height:
 *                   type: integer
 *                 format:
 *                   type: string
 *       400:
 *         description: No file uploaded or invalid file
 *       401:
 *         description: Not authorized
 *       500:
 *         description: Upload failed
 */
router.post('/post-image', protect, uploadPostImage.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const result = formatCloudinaryResponse(req.file);
    res.status(200).json(result);
  } catch (error) {
    if (error.message.includes('Only image files')) {
      return res.status(400).json({ message: error.message });
    }
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size exceeds 5MB limit' });
    }
    console.error('Cloudinary upload error:', error);
    res.status(500).json({ message: 'Failed to upload image to Cloudinary' });
  }
});

/**
 * @swagger
 * /uploads/avatar:
 *   post:
 *     summary: Upload user avatar
 *     tags: [Uploads]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Image file (max 5MB)
 *     responses:
 *       200:
 *         description: Avatar uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 *                 publicId:
 *                   type: string
 *       400:
 *         description: No file uploaded or invalid file
 *       401:
 *         description: Not authorized
 *       500:
 *         description: Upload failed
 */
router.post('/avatar', protect, uploadAvatar.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const result = formatCloudinaryResponse(req.file);
    
    // Save avatar to user's database record
    const user = await User.findById(req.user.id);
    if (user) {
      // Delete old avatar from Cloudinary if it exists
      if (user.avatar && user.avatar.publicId) {
        const cloudinary = require('../config/cloudinary');
        try {
          await cloudinary.uploader.destroy(user.avatar.publicId);
        } catch (deleteError) {
          console.error('Error deleting old avatar from Cloudinary:', deleteError);
          // Continue even if deletion fails
        }
      }
      
      user.avatar = {
        url: result.url,
        publicId: result.publicId
      };
      await user.save();
    }

    res.status(200).json(result);
  } catch (error) {
    if (error.message.includes('Only image files')) {
      return res.status(400).json({ message: error.message });
    }
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size exceeds 5MB limit' });
    }
    console.error('Cloudinary upload error:', error);
    res.status(500).json({ message: 'Failed to upload avatar to Cloudinary' });
  }
});

/**
 * @swagger
 * /uploads/community-icon:
 *   post:
 *     summary: Upload community icon
 *     tags: [Uploads]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Image file (max 5MB)
 *     responses:
 *       200:
 *         description: Icon uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 *                 publicId:
 *                   type: string
 *       400:
 *         description: No file uploaded or invalid file
 *       401:
 *         description: Not authorized
 *       500:
 *         description: Upload failed
 */
router.post('/community-icon', protect, uploadCommunityIcon.single('image'), (req, res) => {
  try {
    if (!req.file) {
      console.error('No file uploaded for community icon');
      return res.status(400).json({ message: 'No file uploaded' });
    }

    console.log('Community icon uploaded successfully:', {
      filename: req.file.originalname,
      cloudinaryUrl: req.file.secure_url,
      publicId: req.file.public_id
    });

    const result = formatCloudinaryResponse(req.file);
    console.log('Formatted response:', result);
    res.status(200).json(result);
  } catch (error) {
    if (error.message.includes('Only image files')) {
      return res.status(400).json({ message: error.message });
    }
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size exceeds 5MB limit' });
    }
    console.error('Cloudinary upload error:', error);
    res.status(500).json({ message: 'Failed to upload community icon to Cloudinary' });
  }
});

/**
 * @swagger
 * /uploads/user-banner:
 *   post:
 *     summary: Upload user profile banner
 *     tags: [Uploads]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Image file (max 5MB)
 *     responses:
 *       200:
 *         description: Banner uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 *                 publicId:
 *                   type: string
 *       400:
 *         description: No file uploaded or invalid file
 *       401:
 *         description: Not authorized
 *       500:
 *         description: Upload failed
 */
router.post('/user-banner', protect, uploadCommunityBanner.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      console.error('No file uploaded for user banner');
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const result = formatCloudinaryResponse(req.file);
    
    // Save banner to user's database record
    const user = await User.findById(req.user.id);
    if (user) {
      // Delete old banner from Cloudinary if it exists
      if (user.banner && user.banner.publicId) {
        const cloudinary = require('../config/cloudinary');
        try {
          await cloudinary.uploader.destroy(user.banner.publicId);
        } catch (deleteError) {
          console.error('Error deleting old banner from Cloudinary:', deleteError);
          // Continue even if deletion fails
        }
      }
      
      user.banner = {
        url: result.url,
        publicId: result.publicId
      };
      await user.save();
    }

    res.status(200).json(result);
  } catch (error) {
    if (error.message.includes('Only image files')) {
      return res.status(400).json({ message: error.message });
    }
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size exceeds 5MB limit' });
    }
    console.error('Cloudinary upload error:', error);
    res.status(500).json({ message: 'Failed to upload user banner to Cloudinary' });
  }
});

/**
 * @swagger
 * /uploads/community-banner:
 *   post:
 *     summary: Upload community banner
 *     tags: [Uploads]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Image file (max 5MB)
 *     responses:
 *       200:
 *         description: Banner uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 *                 publicId:
 *                   type: string
 *       400:
 *         description: No file uploaded or invalid file
 *       401:
 *         description: Not authorized
 *       500:
 *         description: Upload failed
 */
router.post('/community-banner', protect, uploadCommunityBanner.single('image'), (req, res) => {
  try {
    if (!req.file) {
      console.error('No file uploaded for community banner');
      return res.status(400).json({ message: 'No file uploaded' });
    }

    console.log('Community banner uploaded successfully:', {
      filename: req.file.originalname,
      cloudinaryUrl: req.file.secure_url,
      publicId: req.file.public_id
    });

    const result = formatCloudinaryResponse(req.file);
    console.log('Formatted response:', result);
    res.status(200).json(result);
  } catch (error) {
    if (error.message.includes('Only image files')) {
      return res.status(400).json({ message: error.message });
    }
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size exceeds 5MB limit' });
    }
    console.error('Cloudinary upload error:', error);
    res.status(500).json({ message: 'Failed to upload community banner to Cloudinary' });
  }
});

module.exports = router;

