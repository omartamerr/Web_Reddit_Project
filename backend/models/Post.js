const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  // Link to the User who posted
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // Link to the Community where it was posted
  community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community', required: true },
  // Arrays of user IDs to prevent double voting
  upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  downvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }]
}, { timestamps: true });

module.exports = mongoose.model('Post', postSchema);