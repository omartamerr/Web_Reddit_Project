const Community = require('../models/Community');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const cloudinary = require('../config/cloudinary');

// @desc    Create a new community
// @route   POST /api/communities
// @access  Private
const createCommunity = async (req, res) => {
  try {
    const { name, description, restricted, banner, icon } = req.body;

    // 1. Check if community name already exists
    const communityExists = await Community.findOne({ name });
    if (communityExists) {
      return res.status(400).json({ message: 'Community already exists' });
    }

    // 2. Validate name
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ message: 'Community name is required' });
    }
    if (name.length > 21) {
      return res.status(400).json({ message: 'Community name must be 21 characters or less' });
    }
    if (!/^[a-zA-Z0-9_]+$/.test(name)) {
      return res.status(400).json({ message: 'Community name can only contain letters, numbers, and underscores' });
    }

    // 3. Handle Cloudinary image objects
    console.log('Creating community - Received image data:', { 
      icon: icon ? (typeof icon === 'object' ? JSON.stringify(icon) : icon) : null,
      banner: banner ? (typeof banner === 'object' ? JSON.stringify(banner) : banner) : null
    });
    
    // Handle icon - can be object with url/publicId or null
    let iconData = null;
    if (icon) {
      if (typeof icon === 'object' && icon.url) {
        iconData = {
          url: icon.url,
          publicId: icon.publicId || null,
        };
      } else if (typeof icon === 'string') {
        // Legacy: if it's a string URL, convert to object
        iconData = {
          url: icon,
          publicId: null,
        };
      }
    }

    // Handle banner - can be object with url/publicId or null
    let bannerData = null;
    if (banner) {
      if (typeof banner === 'object' && banner.url) {
        bannerData = {
          url: banner.url,
          publicId: banner.publicId || null,
        };
      } else if (typeof banner === 'string') {
        // Legacy: if it's a string URL, convert to object
        bannerData = {
          url: banner,
          publicId: null,
        };
      }
    }

    console.log('Processed image data:', { 
      iconData: iconData ? { url: iconData.url, hasPublicId: !!iconData.publicId } : null,
      bannerData: bannerData ? { url: bannerData.url, hasPublicId: !!bannerData.publicId } : null
    });

    // 4. Create the community
    const community = await Community.create({
      name: name.trim(),
      description: description || '',
      restricted: restricted === true || restricted === 'restricted',
      banner: bannerData,
      icon: iconData,
      creator: req.user.id, // We will get this from the auth middleware
      members: [req.user.id] // Creator is automatically the first member
    });

    // 4. Add community to user's created/joined lists
    await User.findByIdAndUpdate(req.user.id, {
      $push: { createdCommunities: community._id, joinedCommunities: community._id }
    });

    // 5. Populate creator for response
    const populatedCommunity = await Community.findById(community._id)
      .populate('creator', 'username avatar');

    console.log('Community created successfully:', {
      _id: populatedCommunity._id,
      name: populatedCommunity.name,
      banner: populatedCommunity.banner,
      icon: populatedCommunity.icon
    });

    res.status(201).json(populatedCommunity);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Community name is already taken' });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all communities
// @route   GET /api/communities
// @access  Public (but includes members if user is authenticated)
const getCommunities = async (req, res) => {
  try {
    const { sort = 'default', limit } = req.query;
    const Post = require('../models/Post');
    
    // Always include members for sorting purposes
    let communities;
    communities = await Community.find()
      .populate('creator', 'username avatar')
      .lean(); // Use lean() for better performance with sorting

    // Convert to array if needed
    if (!Array.isArray(communities)) {
      communities = Array.from(communities);
    }

    // Apply sorting based on sort parameter
    if (sort === 'popular') {
      // Sort by member count (descending)
      communities = communities.sort((a, b) => (b.members?.length || 0) - (a.members?.length || 0));
    } else if (sort === 'hidden-gems') {
      // Sort by member count (ascending) - least members first
      communities = communities.sort((a, b) => (a.members?.length || 0) - (b.members?.length || 0));
    } else if (sort === 'recommended') {
      // Sort by most recent post activity
      const communityIds = communities.map(c => c._id);
      const recentPosts = await Post.find({ community: { $in: communityIds } })
        .sort({ createdAt: -1 })
        .select('community createdAt')
        .lean();
      
      // Create a map of community ID to most recent post date
      const communityLastPostMap = {};
      recentPosts.forEach(post => {
        const commId = post.community.toString();
        if (!communityLastPostMap[commId] || new Date(post.createdAt) > new Date(communityLastPostMap[commId])) {
          communityLastPostMap[commId] = post.createdAt;
        }
      });
      
      // Sort communities by most recent post (communities with posts first, then by date)
      communities = communities.sort((a, b) => {
        const aId = a._id.toString();
        const bId = b._id.toString();
        const aHasPost = communityLastPostMap[aId];
        const bHasPost = communityLastPostMap[bId];
        
        if (aHasPost && !bHasPost) return -1;
        if (!aHasPost && bHasPost) return 1;
        if (aHasPost && bHasPost) {
          return new Date(bHasPost) - new Date(aHasPost);
        }
        // If neither has posts, randomize
        return Math.random() - 0.5;
      });
    }

    // Apply limit if specified
    if (limit) {
      communities = communities.slice(0, parseInt(limit));
    }

    // If user is not authenticated and we don't need members, exclude them for performance
    // But keep them if sort requires it (popular, hidden-gems)
    if (!req.user && sort === 'default') {
      communities = communities.map(c => {
        const { members, ...rest } = c;
        return rest;
      });
    }

    res.status(200).json(communities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get a single community by name
// @route   GET /api/communities/:name
// @access  Public
const getCommunity = async (req, res) => {
  try {
    const community = await Community.findOne({ name: req.params.name })
      .populate('creator', 'username avatar');
    
    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    // Convert members to array of IDs (strings) for easier frontend checking
    const communityObj = community.toObject();
    if (communityObj.members) {
      communityObj.members = communityObj.members.map(m => m.toString ? m.toString() : m._id.toString());
    }
    
    // Format approvedUsers to array of IDs (strings)
    if (communityObj.approvedUsers) {
      communityObj.approvedUsers = communityObj.approvedUsers.map(id => id.toString ? id.toString() : id._id?.toString() || id);
    }
    
    // Format postRequests - populate user field if needed
    if (communityObj.postRequests && communityObj.postRequests.length > 0) {
      await Community.populate(community, { path: 'postRequests.user', select: 'username' });
      communityObj.postRequests = community.postRequests.map(req => ({
        user: typeof req.user === 'object' ? req.user._id.toString() : req.user.toString(),
        requestedAt: req.requestedAt
      }));
    }

    console.log('Sending community data:', {
      name: community.name,
      banner: community.banner,
      icon: community.icon,
      bannerUrl: community.banner?.url,
      iconUrl: community.icon?.url
    });

    res.status(200).json(communityObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Join or leave a community
// @route   PUT /api/communities/:name/join
// @access  Private
const joinCommunity = async (req, res) => {
  try {
    const { name } = req.params;
    const userId = req.user.id;

    const community = await Community.findOne({ name });
    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    const isMember = community.members.some(memberId => memberId.toString() === userId.toString());

    if (isMember) {
      // Leave community
      await Community.findByIdAndUpdate(community._id, {
        $pull: { members: userId }
      });
      await User.findByIdAndUpdate(userId, {
        $pull: { joinedCommunities: community._id }
      });
      res.status(200).json({ message: 'Left community', joined: false });
    } else {
      // Join community
      await Community.findByIdAndUpdate(community._id, {
        $addToSet: { members: userId }
      });
      await User.findByIdAndUpdate(userId, {
        $addToSet: { joinedCommunities: community._id }
      });
      res.status(200).json({ message: 'Joined community', joined: true });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update community
// @route   PUT /api/communities/:name
// @access  Private (creator only)
const updateCommunity = async (req, res) => {
  try {
    const { name } = req.params;
    const { newName, description, banner, icon } = req.body;
    const userId = req.user.id;

    const community = await Community.findOne({ name });
    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    // Check if user is the creator
    if (community.creator.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Only the creator can update the community' });
    }

    // Validate new name if provided
    if (newName && newName !== name) {
      if (newName.length > 21) {
        return res.status(400).json({ message: 'Community name must be 21 characters or less' });
      }
      if (!/^[a-zA-Z0-9_]+$/.test(newName)) {
        return res.status(400).json({ message: 'Community name can only contain letters, numbers, and underscores' });
      }
      
      // Check if new name is already taken
      const nameExists = await Community.findOne({ name: newName });
      if (nameExists) {
        return res.status(400).json({ message: 'Community name is already taken' });
      }

      community.name = newName.trim();
    }

    // Update description
    if (description !== undefined) {
      community.description = description.trim();
    }

    // Update banner if provided
    if (banner !== undefined) {
      if (banner && typeof banner === 'object' && banner.url) {
        // Delete old banner from Cloudinary if it exists
        if (community.banner && community.banner.publicId) {
          const cloudinary = require('../config/cloudinary');
          try {
            await cloudinary.uploader.destroy(community.banner.publicId);
          } catch (deleteError) {
            console.error('Error deleting old banner from Cloudinary:', deleteError);
          }
        }
        community.banner = {
          url: banner.url,
          publicId: banner.publicId || null,
        };
      } else if (banner === null) {
        // Delete banner
        if (community.banner && community.banner.publicId) {
          const cloudinary = require('../config/cloudinary');
          try {
            await cloudinary.uploader.destroy(community.banner.publicId);
          } catch (deleteError) {
            console.error('Error deleting banner from Cloudinary:', deleteError);
          }
        }
        community.banner = { url: null, publicId: null };
      }
    }

    // Update icon if provided
    if (icon !== undefined) {
      if (icon && typeof icon === 'object' && icon.url) {
        // Delete old icon from Cloudinary if it exists
        if (community.icon && community.icon.publicId) {
          const cloudinary = require('../config/cloudinary');
          try {
            await cloudinary.uploader.destroy(community.icon.publicId);
          } catch (deleteError) {
            console.error('Error deleting old icon from Cloudinary:', deleteError);
          }
        }
        community.icon = {
          url: icon.url,
          publicId: icon.publicId || null,
        };
      } else if (icon === null) {
        // Delete icon
        if (community.icon && community.icon.publicId) {
          const cloudinary = require('../config/cloudinary');
          try {
            await cloudinary.uploader.destroy(community.icon.publicId);
          } catch (deleteError) {
            console.error('Error deleting icon from Cloudinary:', deleteError);
          }
        }
        community.icon = { url: null, publicId: null };
      }
    }

    await community.save();

    // Populate creator for response
    const updatedCommunity = await Community.findById(community._id)
      .populate('creator', 'username avatar');

    res.status(200).json(updatedCommunity);
  } catch (error) {
    console.error('Error updating community:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Request to post in restricted community
// @route   POST /api/communities/:name/request-post
// @access  Private
const requestToPost = async (req, res) => {
  try {
    const { name } = req.params;
    const userId = req.user.id;

    const community = await Community.findOne({ name });
    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    if (!community.restricted) {
      return res.status(400).json({ message: 'This community is not restricted' });
    }

    // Check if user is already approved
    const isApproved = community.approvedUsers.some(id => id.toString() === userId.toString());
    if (isApproved) {
      return res.status(400).json({ message: 'You are already approved to post in this community' });
    }

    // Check if request already exists
    const existingRequest = community.postRequests.find(
      req => req.user.toString() === userId.toString()
    );
    if (existingRequest) {
      return res.status(400).json({ message: 'You have already requested to post in this community' });
    }

    // Add request
    community.postRequests.push({
      user: userId,
      requestedAt: new Date()
    });
    await community.save();

    // Create notification for community creator
    await Notification.create({
      user: community.creator,
      type: 'post_request',
      community: community._id,
      fromUser: userId,
    });

    res.status(200).json({ message: 'Post request sent to community creator' });
  } catch (error) {
    console.error('Error requesting to post:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve post request
// @route   PUT /api/communities/:name/approve-post/:userId
// @access  Private (Creator only)
const approvePostRequest = async (req, res) => {
  try {
    const { name, userId } = req.params;
    const creatorId = req.user.id;

    const community = await Community.findOne({ name });
    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    // Check if user is the creator
    if (community.creator.toString() !== creatorId.toString()) {
      return res.status(403).json({ message: 'Only the creator can approve post requests' });
    }

    // Add user to approvedUsers
    if (!community.approvedUsers.some(id => id.toString() === userId)) {
      community.approvedUsers.push(userId);
    }

    // Remove from postRequests
    community.postRequests = community.postRequests.filter(
      req => req.user.toString() !== userId
    );
    await community.save();

    // Create notification for the requesting user
    await Notification.create({
      user: userId,
      type: 'post_approved',
      community: community._id,
      fromUser: creatorId,
    });

    // Mark the original request notification as read
    await Notification.updateMany(
      {
        user: creatorId,
        type: 'post_request',
        community: community._id,
        fromUser: userId,
        read: false
      },
      { read: true, readAt: new Date() }
    );

    res.status(200).json({ message: 'Post request approved' });
  } catch (error) {
    console.error('Error approving post request:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Decline post request
// @route   PUT /api/communities/:name/decline-post/:userId
// @access  Private (Creator only)
const declinePostRequest = async (req, res) => {
  try {
    const { name, userId } = req.params;
    const creatorId = req.user.id;

    const community = await Community.findOne({ name });
    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    // Check if user is the creator
    if (community.creator.toString() !== creatorId.toString()) {
      return res.status(403).json({ message: 'Only the creator can decline post requests' });
    }

    // Remove from postRequests
    community.postRequests = community.postRequests.filter(
      req => req.user.toString() !== userId
    );
    await community.save();

    // Create notification for the requesting user
    await Notification.create({
      user: userId,
      type: 'post_declined',
      community: community._id,
      fromUser: creatorId,
    });

    // Mark the original request notification as read
    await Notification.updateMany(
      {
        user: creatorId,
        type: 'post_request',
        community: community._id,
        fromUser: userId,
        read: false
      },
      { read: true, readAt: new Date() }
    );

    res.status(200).json({ message: 'Post request declined' });
  } catch (error) {
    console.error('Error declining post request:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a community
// @route   DELETE /api/communities/:name
// @access  Private (Creator only)
const deleteCommunity = async (req, res) => {
  try {
    const { name } = req.params;
    const userId = req.user.id;

    const community = await Community.findOne({ name });
    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    // Check if user is the creator
    if (community.creator.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Only the creator can delete this community' });
    }

    // Find all posts in this community
    const posts = await Post.find({ community: community._id });

    // Delete all comments in those posts
    for (const post of posts) {
      if (post.comments && post.comments.length > 0) {
        await Comment.deleteMany({ _id: { $in: post.comments } });
      }
      // Delete post images from Cloudinary
      if (post.image && post.image.publicId) {
        try {
          await cloudinary.uploader.destroy(post.image.publicId);
        } catch (error) {
          console.error('Error deleting post image from Cloudinary:', error);
        }
      }
    }

    // Delete all posts in the community
    await Post.deleteMany({ community: community._id });

    // Delete community images from Cloudinary
    if (community.banner && community.banner.publicId) {
      try {
        await cloudinary.uploader.destroy(community.banner.publicId);
      } catch (error) {
        console.error('Error deleting community banner from Cloudinary:', error);
      }
    }
    if (community.icon && community.icon.publicId) {
      try {
        await cloudinary.uploader.destroy(community.icon.publicId);
      } catch (error) {
        console.error('Error deleting community icon from Cloudinary:', error);
      }
    }

    // Delete the community
    await community.deleteOne();

    res.status(200).json({ message: 'Community deleted successfully' });
  } catch (error) {
    console.error('Error deleting community:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createCommunity,
  getCommunities,
  getCommunity,
  joinCommunity,
  updateCommunity,
  requestToPost,
  approvePostRequest,
  declinePostRequest,
  deleteCommunity,
};