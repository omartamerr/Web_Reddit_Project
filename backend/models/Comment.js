const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  content: { type: String, required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
  // Essential for nested comments (replies to replies)
  parentComment: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null },
  // Arrays of user IDs to prevent double voting
  upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  downvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  // Cloudinary image object for image comments
  image: {
    url: { type: String, default: null },
    publicId: { type: String, default: null },
  },
}, { timestamps: true });

module.exports = mongoose.model('Comment', commentSchema);