const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  // Cloudinary avatar object
  avatar: {
    url: { type: String, default: null },
    publicId: { type: String, default: null },
  },
  // Cloudinary banner object
  banner: {
    url: { type: String, default: null },
    publicId: { type: String, default: null },
  },
  bio: { type: String, default: "" },
  gender: { type: String, enum: ['male', 'female', ''], default: '' },
  // We keep track of which communities the user made or joined
  createdCommunities: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Community' }],
  joinedCommunities: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Community' }],
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);