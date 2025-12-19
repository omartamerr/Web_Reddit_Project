const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  // Cloudinary image object for image posts
  image: {
    url: { type: String, default: null },
    publicId: { type: String, default: null },
  },
  // Link to the User who posted
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // Link to the Community where it was posted
  community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community', required: true },
  // Arrays of user IDs to prevent double voting
  upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  downvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
  // Pinned post in community
  pinned: { type: Boolean, default: false },
  // Post flair/tag
  flair: { type: String, default: null },
}, { timestamps: true });

module.exports = mongoose.model('Post', postSchema);