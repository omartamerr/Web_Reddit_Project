// Cloudinary configuration for image storage and management
const cloudinary = require('cloudinary').v2;
const dotenv = require('dotenv');

dotenv.config();

// Get Cloudinary credentials from environment variables
const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

// Validate that all required credentials are present
if (!cloudName || !apiKey || !apiSecret) {
  console.error('⚠️  WARNING: Cloudinary credentials are missing!');
  console.error('Please set the following in your .env file:');
  console.error('  CLOUDINARY_CLOUD_NAME=your_cloud_name');
  console.error('  CLOUDINARY_API_KEY=your_api_key');
  console.error('  CLOUDINARY_API_SECRET=your_api_secret');
} else {
  console.log('✅ Cloudinary configured:', {
    cloud_name: cloudName,
    api_key: apiKey ? `${apiKey.substring(0, 4)}...` : 'missing',
    api_secret: apiSecret ? '***' : 'missing'
  });
}

// Initialize Cloudinary with credentials
cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
});

module.exports = cloudinary;

