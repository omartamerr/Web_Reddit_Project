const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { 
    type: String, 
    enum: ['message', 'comment', 'upvote', 'downvote', 'follow', 'post_request', 'post_approved', 'post_declined', 'post'], 
    required: true 
  },
  message: { type: mongoose.Schema.Types.ObjectId, ref: 'Message', default: null },
  post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', default: null },
  comment: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null },
  community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community', default: null },
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  read: { type: Boolean, default: false },
  readAt: { type: Date, default: null },
}, { timestamps: true });

// Index for efficient querying
notificationSchema.index({ user: 1, read: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);

