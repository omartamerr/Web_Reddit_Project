const cloudinary = require('../config/cloudinary');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

// Test Cloudinary configuration
console.log('Testing Cloudinary configuration...');
console.log('Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME || 'NOT SET');
console.log('API Key:', process.env.CLOUDINARY_API_KEY ? `${process.env.CLOUDINARY_API_KEY.substring(0, 4)}...` : 'NOT SET');
console.log('API Secret:', process.env.CLOUDINARY_API_SECRET ? 'SET' : 'NOT SET');

// Test Cloudinary connection
cloudinary.api.ping()
  .then(result => {
    console.log('✅ Cloudinary connection successful!');
    console.log('Status:', result.status);
    process.exit(0);
  })
  .catch(error => {
    console.error('❌ Cloudinary connection failed:', error.message);
    if (error.message.includes('Invalid API Key')) {
      console.error('Please check your CLOUDINARY_API_KEY in .env file');
    } else if (error.message.includes('Invalid signature')) {
      console.error('Please check your CLOUDINARY_API_SECRET in .env file');
    }
    process.exit(1);
  });

