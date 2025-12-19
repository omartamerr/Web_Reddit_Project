const mongoose = require('mongoose');

const communitySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  // The owner of the community
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // List of all members
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  // Cloudinary icon object
  icon: {
    url: { type: String, default: null },
    publicId: { type: String, default: null },
  },
  // Cloudinary banner object
  banner: {
    url: { type: String, default: null },
    publicId: { type: String, default: null },
  },
  // Community type: public or restricted
  restricted: { type: Boolean, default: false },
  // Approved users who can post in restricted communities
  approvedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  // Pending post requests for restricted communities
  postRequests: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    requestedAt: { type: Date, default: Date.now }
  }],
}, { timestamps: true });

module.exports = mongoose.model('Community', communitySchema);