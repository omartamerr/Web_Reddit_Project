const mongoose = require('mongoose');

const draftSchema = new mongoose.Schema({
  title: { type: String, default: '' },
  content: { type: String, default: '' },
  // Cloudinary image object for image posts
  image: {
    url: { type: String, default: null },
    publicId: { type: String, default: null },
  },
  // Link to the User who created the draft
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // Link to the Community (can be null if not selected yet)
  community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community', default: null },
  // Status: 'editing', 'saved'
  status: { type: String, default: 'editing' },
}, { timestamps: true });

module.exports = mongoose.model('Draft', draftSchema);

