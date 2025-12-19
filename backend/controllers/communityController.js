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

// ... existing imports ...

// @desc    Join or Leave a community
// @route   PUT /api/communities/:id/join
// @access  Private
const joinCommunity = async (req, res) => {
  try {
    const communityId = req.params.id;
    const userId = req.user.id;

    const community = await Community.findById(communityId);
    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    // Check if user is already a member
    if (community.members.includes(userId)) {
      // LEAVE: Remove user from community members
      community.members = community.members.filter((id) => id.toString() !== userId);
      
      // Remove community from user's joined list
      await User.findByIdAndUpdate(userId, {
        $pull: { joinedCommunities: communityId }
      });
      
      await community.save();
      res.status(200).json({ message: 'Community left', members: community.members });
    } else {
      // JOIN: Add user to community members
      community.members.push(userId);
      
      // Add community to user's joined list
      await User.findByIdAndUpdate(userId, {
        $push: { joinedCommunities: communityId }
      });

      await community.save();
      res.status(200).json({ message: 'Community joined', members: community.members });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ... existing functions ...

// @desc    Get single community by ID
// @route   GET /api/communities/:id
// @access  Public
const getCommunityById = async (req, res) => {
  try {
    const community = await Community.findById(req.params.id)
      .populate('members', 'username'); // Show us who the members are

    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    res.status(200).json(community);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE EXPORTS AGAIN
module.exports = {
  createCommunity,
  getCommunities,
  joinCommunity,
  getCommunityById 
};
