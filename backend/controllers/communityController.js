const Community = require('../models/Community');
const User = require('../models/User');

// @desc    Create a new community
// @route   POST /api/communities
// @access  Private
const createCommunity = async (req, res) => {
  try {
    const { name, description } = req.body;

    // 1. Check if community name already exists
    const communityExists = await Community.findOne({ name });
    if (communityExists) {
      return res.status(400).json({ message: 'Community already exists' });
    }

    // 2. Create the community
    const community = await Community.create({
      name,
      description,
      creator: req.user.id, // We will get this from the auth middleware
      members: [req.user.id] // Creator is automatically the first member
    });

    // 3. Add community to user's created/joined lists
    await User.findByIdAndUpdate(req.user.id, {
      $push: { createdCommunities: community._id, joinedCommunities: community._id }
    });

    res.status(201).json(community);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all communities
// @route   GET /api/communities
// @access  Public
const getCommunities = async (req, res) => {
  try {
    const communities = await Community.find();
    res.status(200).json(communities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createCommunity,
  getCommunities
};