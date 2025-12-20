const Post = require('../models/Post');
const Community = require('../models/Community');
const Comment = require('../models/Comment'); // Import Comment model so it's registered for populate
const Notification = require('../models/Notification');

// @desc    Get all posts
// @route   GET /api/posts
// @access  Public
const getPosts = async (req, res) => {
  try {
    const { sort = 'new', limit = 25, community, author, upvotedBy, downvotedBy } = req.query;
    
    let query = {};
    if (community) {
      const communityDoc = await Community.findOne({ name: community });
      if (communityDoc) {
        query.community = communityDoc._id;
      }
    }
    if (author) {
      const authorDoc = await require('../models/User').findOne({ username: author });
      if (authorDoc) {
        query.author = authorDoc._id;
      }
    }
    if (upvotedBy) {
      const User = require('../models/User');
      const userDoc = await User.findOne({ username: upvotedBy });
      if (userDoc) {
        query.upvotes = userDoc._id;
      } else {
        return res.status(200).json([]);
      }
    }
    if (downvotedBy) {
      const User = require('../models/User');
      const userDoc = await User.findOne({ username: downvotedBy });
      if (userDoc) {
        query.downvotes = userDoc._id;
      } else {
        return res.status(200).json([]);
      }
    }

    let posts = await Post.find(query)
      .populate('author', 'username avatar')
      .populate('community', 'name icon')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    // Sort posts based on sort parameter
    if (sort === 'hot' || sort === 'best') {
      posts = posts.sort((a, b) => {
        const scoreA = a.upvotes.length - a.downvotes.length;
        const scoreB = b.upvotes.length - b.downvotes.length;
        return scoreB - scoreA;
      });
    }

    // Format posts for frontend
    const userId = req.user?.id?.toString();
    const formattedPosts = posts.map(post => {
      // Handle both old format (imageUrl string) and new format (image object)
      let imageUrl = null;
      if (post.image) {
        if (typeof post.image === 'string') {
          imageUrl = post.image;
        } else if (post.image.url) {
          imageUrl = post.image.url;
        }
      }
      // Also check for legacy imageUrl field
      if (!imageUrl && post.imageUrl) {
        imageUrl = post.imageUrl;
      }
      
      // Check if user has voted
      const userUpvoted = userId && post.upvotes.some(id => id.toString() === userId);
      const userDownvoted = userId && post.downvotes.some(id => id.toString() === userId);
      
      return {
        _id: post._id,
        title: post.title,
        content: post.content,
        subreddit: post.community?.name || 'Unknown',
        subredditIcon: post.community?.icon?.url || null,
        author: post.author?.username || 'Unknown',
        authorId: post.author?._id || post.author,
        authorAvatar: post.author?.avatar?.url || null,
        upvotes: post.upvotes.length,
        downvotes: post.downvotes.length,
        userUpvoted: userUpvoted || false,
        userDownvoted: userDownvoted || false,
        comments: post.comments ? post.comments.length : 0,
        createdAt: post.createdAt,
        timeAgo: getTimeAgo(post.createdAt),
        image: imageUrl,
        pinned: post.pinned || false,
        flair: post.flair || null,
      };
    });

    res.status(200).json(formattedPosts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get posts upvoted by user
// @route   GET /api/posts?upvotedBy=userId
// @access  Public
// This is handled in getPosts by checking the upvotedBy query param

// @desc    Get posts downvoted by user
// @route   GET /api/posts?downvotedBy=userId
// @access  Public
// This is handled in getPosts by checking the downvotedBy query param

// @desc    Get a single post
// @route   GET /api/posts/:id
// @access  Public
const getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'username avatar')
      .populate('community', 'name icon')
      .populate({
        path: 'comments',
        populate: [
          { path: 'author', select: 'username avatar' },
          { path: 'parentComment', select: 'author' }
        ]
      });

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user has voted
    const userId = req.user?.id?.toString();
    const userUpvoted = userId && post.upvotes.some(id => id.toString() === userId);
    const userDownvoted = userId && post.downvotes.some(id => id.toString() === userId);

    // Format comments with vote status
    const formattedComments = post.comments ? post.comments.map(comment => {
      const commentObj = comment.toObject ? comment.toObject() : comment;
      const commentUserUpvoted = userId && commentObj.upvotes && commentObj.upvotes.some(id => id.toString() === userId);
      const commentUserDownvoted = userId && commentObj.downvotes && commentObj.downvotes.some(id => id.toString() === userId);
      
      return {
        ...commentObj,
        upvotes: commentObj.upvotes ? commentObj.upvotes.length : 0,
        downvotes: commentObj.downvotes ? commentObj.downvotes.length : 0,
        userUpvoted: commentUserUpvoted || false,
        userDownvoted: commentUserDownvoted || false,
      };
    }) : [];

    res.status(200).json({
      _id: post._id,
      title: post.title,
      content: post.content,
      subreddit: post.community?.name || 'Unknown',
      subredditIcon: post.community?.icon?.url || null,
      author: post.author?.username || 'Unknown',
      authorId: post.author?._id || post.author,
      authorAvatar: post.author?.avatar?.url || null,
      upvotes: post.upvotes.length,
      downvotes: post.downvotes.length,
      userUpvoted: userUpvoted || false,
      userDownvoted: userDownvoted || false,
      comments: formattedComments, // Array of formatted comment objects with vote status
      commentsCount: formattedComments.length, // Count for display
      createdAt: post.createdAt,
      timeAgo: getTimeAgo(post.createdAt),
      image: post.image?.url || null, // Return Cloudinary URL as string
      pinned: post.pinned || false,
      flair: post.flair || null,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res) => {
  try {
    const { title, content, community } = req.body;

    // Find community by name
    const communityDoc = await Community.findOne({ name: community });
    if (!communityDoc) {
      return res.status(404).json({ message: 'Community not found' });
    }

    // Check if community is restricted and user is approved
    if (communityDoc.restricted) {
      const userId = req.user.id.toString();
      const isCreator = communityDoc.creator.toString() === userId;
      const isApproved = communityDoc.approvedUsers.some(id => id.toString() === userId);
      
      if (!isCreator && !isApproved) {
        return res.status(403).json({ message: 'You need to be approved to post in this restricted community' });
      }
    }

    // Handle Cloudinary image object
    const imageData = req.body.image ? {
      url: req.body.image.url || null,
      publicId: req.body.image.publicId || null,
    } : null;

    const post = await Post.create({
      title,
      content,
      image: imageData,
      author: req.user.id,
      community: communityDoc._id,
      pinned: req.body.pinned || false,
      flair: req.body.flair || null,
    });

    const populatedPost = await Post.findById(post._id)
      .populate('author', 'username')
      .populate({
        path: 'community',
        select: 'name icon creator',
        populate: { path: 'creator', select: '_id' }
      });

    // Notify community creator if not the post author
    if (populatedPost.community && populatedPost.community.creator) {
      const creatorId = populatedPost.community.creator._id || populatedPost.community.creator;
      if (creatorId.toString() !== req.user.id.toString()) {
        await Notification.create({
          user: creatorId,
          type: 'post',
          post: post._id,
          community: populatedPost.community._id,
          fromUser: req.user.id,
        });
      }
    }

    res.status(201).json({
      _id: populatedPost._id,
      title: populatedPost.title,
      content: populatedPost.content,
      image: populatedPost.image?.url || null, // Return Cloudinary URL as string
      subreddit: populatedPost.community?.name || 'Unknown',
      subredditIcon: populatedPost.community?.icon?.url || null,
      author: populatedPost.author?.username || 'Unknown',
      upvotes: 0,
      downvotes: 0,
      comments: 0,
      createdAt: populatedPost.createdAt,
      timeAgo: getTimeAgo(populatedPost.createdAt),
      pinned: populatedPost.pinned || false,
      flair: populatedPost.flair || null,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upvote a post
// @route   PUT /api/posts/:id/upvote
// @access  Private
const upvotePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const userId = req.user.id.toString();
    const hasUpvoted = post.upvotes.some(id => id.toString() === userId);
    const hasDownvoted = post.downvotes.some(id => id.toString() === userId);

    if (hasUpvoted) {
      // Remove upvote
      post.upvotes = post.upvotes.filter(id => id.toString() !== userId);
    } else {
      // Add upvote and remove downvote if exists
      // Check if user is already in upvotes to avoid duplicates
      if (!post.upvotes.some(id => id.toString() === userId)) {
        post.upvotes.push(req.user.id);
      }
      // Remove from downvotes if exists
      post.downvotes = post.downvotes.filter(id => id.toString() !== userId);
      
      // Notify post author if not the voter (only when adding upvote, not removing)
      const postAuthorId = post.author.toString();
      if (postAuthorId !== userId) {
        // Check if notification already exists to avoid duplicates
        const existingNotification = await Notification.findOne({
          user: postAuthorId,
          type: 'upvote',
          post: post._id,
          fromUser: req.user.id,
          read: false
        });
        
        if (!existingNotification) {
          await Notification.create({
            user: postAuthorId,
            type: 'upvote',
            post: post._id,
            fromUser: req.user.id,
          });
        }
      }
    }

    await post.save();
    
    // Reload post to get fresh vote counts
    const updatedPost = await Post.findById(req.params.id);
    
    res.status(200).json({
      upvotes: updatedPost.upvotes.length,
      downvotes: updatedPost.downvotes.length,
      userUpvoted: updatedPost.upvotes.some(id => id.toString() === userId),
      userDownvoted: updatedPost.downvotes.some(id => id.toString() === userId),
    });
  } catch (error) {
    console.error('Error upvoting post:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Downvote a post
// @route   PUT /api/posts/:id/downvote
// @access  Private
const downvotePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const userId = req.user.id.toString();
    const hasDownvoted = post.downvotes.some(id => id.toString() === userId);
    const hasUpvoted = post.upvotes.some(id => id.toString() === userId);

    if (hasDownvoted) {
      // Remove downvote
      post.downvotes = post.downvotes.filter(id => id.toString() !== userId);
    } else {
      // Add downvote and remove upvote if exists
      // Check if user is already in downvotes to avoid duplicates
      if (!post.downvotes.some(id => id.toString() === userId)) {
        post.downvotes.push(req.user.id);
      }
      // Remove from upvotes if exists
      post.upvotes = post.upvotes.filter(id => id.toString() !== userId);
      
      // Notify post author if not the voter (only when adding downvote, not removing)
      const postAuthorId = post.author.toString();
      if (postAuthorId !== userId) {
        // Check if notification already exists to avoid duplicates
        const existingNotification = await Notification.findOne({
          user: postAuthorId,
          type: 'downvote',
          post: post._id,
          fromUser: req.user.id,
          read: false
        });
        
        if (!existingNotification) {
          await Notification.create({
            user: postAuthorId,
            type: 'downvote',
            post: post._id,
            fromUser: req.user.id,
          });
        }
      }
    }

    await post.save();
    
    // Reload post to get fresh vote counts
    const updatedPost = await Post.findById(req.params.id);
    
    res.status(200).json({
      upvotes: updatedPost.upvotes.length,
      downvotes: updatedPost.downvotes.length,
      userUpvoted: updatedPost.upvotes.some(id => id.toString() === userId),
      userDownvoted: updatedPost.downvotes.some(id => id.toString() === userId),
    });
  } catch (error) {
    console.error('Error downvoting post:', error);
    res.status(500).json({ message: error.message });
  }
};

// Helper function to calculate time ago
const getTimeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  
  if (seconds < 60) return `${seconds} seconds ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 86400)} days ago`;
  return `${Math.floor(seconds / 2592000)} months ago`;
};

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private (author only)
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user is the author
    if (post.author.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    // Delete associated comments
    await Comment.deleteMany({ post: post._id });

    // Delete image from Cloudinary if exists
    if (post.image && post.image.publicId) {
      const cloudinary = require('../config/cloudinary');
      try {
        await cloudinary.uploader.destroy(post.image.publicId);
      } catch (deleteError) {
        console.error('Error deleting image from Cloudinary:', deleteError);
      }
    }

    // Delete the post
    await Post.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Error deleting post:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPosts,
  getPost,
  createPost,
  upvotePost,
  downvotePost,
  deletePost,
};

