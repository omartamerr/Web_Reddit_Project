const mongoose = require('mongoose');

const communitySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  // The owner of the community
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // List of all members
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  icon: { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model('Community', communitySchema);