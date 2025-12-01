const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  profilePicture: { type: String, default: "" },
  bio: { type: String, default: "" },
  // We keep track of which communities the user made or joined
  createdCommunities: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Community' }],
  joinedCommunities: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Community' }],
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);