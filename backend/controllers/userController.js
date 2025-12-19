const User = require('../models/User');
const bcrypt = require('bcryptjs');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const Community = require('../models/Community');
const Draft = require('../models/Draft');
const cloudinary = require('../config/cloudinary');

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const { username, bio, gender } = req.body;
    const userId = req.user.id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if username is being changed and if it's already taken
    if (username && username !== user.username) {
      const usernameExists = await User.findOne({ username });
      if (usernameExists) {
        return res.status(400).json({ message: 'Username already taken' });
      }
      
      // Validate username (alphanumeric and underscores, max 21 chars)
      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        return res.status(400).json({ message: 'Username can only contain letters, numbers, and underscores' });
      }
      if (username.length > 21) {
        return res.status(400).json({ message: 'Username must be 21 characters or less' });
      }
      if (username.length < 3) {
        return res.status(400).json({ message: 'Username must be at least 3 characters' });
      }
    }

    // Validate bio (max 500 characters)
    if (bio !== undefined && bio.length > 500) {
      return res.status(400).json({ message: 'Bio must be 500 characters or less' });
    }

    // Validate gender
    if (gender !== undefined && gender !== '' && gender !== 'male' && gender !== 'female') {
      return res.status(400).json({ message: 'Gender must be male, female, or empty' });
    }

    // Update user fields
    if (username) user.username = username;
    if (bio !== undefined) user.bio = bio;
    if (gender !== undefined) user.gender = gender;

    await user.save();

    res.status(200).json({
      _id: user._id,
      username: user.username,
      email: user.email,
      bio: user.bio,
      gender: user.gender,
      avatar: user.avatar,
      banner: user.banner,
      createdAt: user.createdAt,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Search users by username
// @route   GET /api/users/search?q=query
// @access  Public
const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.trim() === '') {
      return res.status(200).json([]);
    }

    const query = q.trim();
    const users = await User.find({
      username: { $regex: query, $options: 'i' }
    })
    .select('username avatar banner bio')
    .limit(10);

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user account
// @route   DELETE /api/users/account
// @access  Private
const deleteUserAccount = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete all posts by the user (and their images)
    const userPosts = await Post.find({ author: userId });
    for (const post of userPosts) {
      // Delete all comments in these posts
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
    await Post.deleteMany({ author: userId });

    // Delete all comments by the user (and their images)
    const userComments = await Comment.find({ author: userId });
    for (const comment of userComments) {
      if (comment.image && comment.image.publicId) {
        try {
          await cloudinary.uploader.destroy(comment.image.publicId);
        } catch (error) {
          console.error('Error deleting comment image from Cloudinary:', error);
        }
      }
    }
    await Comment.deleteMany({ author: userId });

    // Delete all messages sent or received by the user
    await Message.deleteMany({ 
      $or: [
        { sender: userId },
        { recipient: userId }
      ]
    });

    // Delete all notifications for the user
    await Notification.deleteMany({ user: userId });

    // Delete all drafts by the user
    await Draft.deleteMany({ author: userId });

    // Delete all communities created by the user
    const userCommunities = await Community.find({ creator: userId });
    for (const community of userCommunities) {
      // Find all posts in this community
      const communityPosts = await Post.find({ community: community._id });
      
      // Delete all comments in those posts
      for (const post of communityPosts) {
        if (post.comments && post.comments.length > 0) {
          await Comment.deleteMany({ _id: { $in: post.comments } });
        }
        // Delete post images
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
      
      // Delete community images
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
      
      await community.deleteOne();
    }

    // Remove user from all communities they joined
    await Community.updateMany(
      { members: userId },
      { $pull: { members: userId } }
    );

    // Delete user images from Cloudinary
    if (user.avatar && user.avatar.publicId) {
      try {
        await cloudinary.uploader.destroy(user.avatar.publicId);
      } catch (error) {
        console.error('Error deleting user avatar from Cloudinary:', error);
      }
    }
    if (user.banner && user.banner.publicId) {
      try {
        await cloudinary.uploader.destroy(user.banner.publicId);
      } catch (error) {
        console.error('Error deleting user banner from Cloudinary:', error);
      }
    }

    // Delete the user account
    await user.deleteOne();

    res.status(200).json({ message: 'Account deleted successfully' });
  } catch (error) {
    console.error('Error deleting user account:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  updateUserProfile,
  searchUsers,
  deleteUserAccount,
};

