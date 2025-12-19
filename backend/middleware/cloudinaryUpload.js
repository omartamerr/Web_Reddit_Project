const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

// File filter - only images
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(file.originalname.toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files are allowed! (jpeg, jpg, png, gif, webp)'));
  }
};

// Create storage configurations for different upload types
const createStorage = (folder, transformations) => {
  return new CloudinaryStorage({
    cloudinary: cloudinary,
    params: async (req, file) => {
      return {
        folder: `reddit-clone/${folder}`,
        allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
        transformation: transformations,
        format: 'auto',
        quality: 'auto',
      };
    },
  });
};

// Post image storage - max width 1600, format auto, quality auto
const postStorage = createStorage('posts', [
  { width: 1600, crop: 'limit' },
  { quality: 'auto', fetch_format: 'auto' }
]);

// Avatar storage - 512x512 square crop
const avatarStorage = createStorage('avatars', [
  { width: 512, height: 512, crop: 'fill', gravity: 'face' },
  { quality: 'auto', fetch_format: 'auto' }
]);

// Community icon storage - 512x512 square crop
const communityIconStorage = createStorage('communities', [
  { width: 512, height: 512, crop: 'fill' },
  { quality: 'auto', fetch_format: 'auto' }
]);

// Community banner storage - 1600x400 crop fill
const communityBannerStorage = createStorage('communities', [
  { width: 1600, height: 400, crop: 'fill' },
  { quality: 'auto', fetch_format: 'auto' }
]);

// Create multer instances for each upload type
const uploadPostImage = multer({
  storage: postStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: fileFilter,
});

const uploadAvatar = multer({
  storage: avatarStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: fileFilter,
});

const uploadCommunityIcon = multer({
  storage: communityIconStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: fileFilter,
});

const uploadCommunityBanner = multer({
  storage: communityBannerStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: fileFilter,
});

module.exports = {
  uploadPostImage,
  uploadAvatar,
  uploadCommunityIcon,
  uploadCommunityBanner,
};

