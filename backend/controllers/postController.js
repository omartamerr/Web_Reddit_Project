const Post = require('../models/Post');
const Community = require('../models/Community');

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res) => {
  try {
    const { title, content, communityId } = req.body;

    // 1. Verify community exists
    const community = await Community.findById(communityId);
    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    // 2. Create Post
    const post = await Post.create({
      title,
      content,
      community: communityId,
      author: req.user.id
    });

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all posts (The Feed)
// @route   GET /api/posts
// @access  Public
const getPosts = async (req, res) => {
  try {
    // "populate" fills in the author/community details instead of just showing IDs
    const posts = await Post.find()
      .populate('author', 'username')
      .populate('community', 'name')
      .sort({ createdAt: -1 }); // Newest first

    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ... existing createPost and getPosts code ...

// @desc    Upvote a post
// @route   PUT /api/posts/:id/upvote
// @access  Private
const upvotePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if already upvoted
    if (post.upvotes.includes(req.user.id)) {
      // Logic: Un-upvote (remove user from array)
      post.upvotes = post.upvotes.filter((id) => id.toString() !== req.user.id);
    } else {
      // Logic: Add upvote
      post.upvotes.push(req.user.id);
      
      // Logic: Remove from downvotes if they previously downvoted
      post.downvotes = post.downvotes.filter((id) => id.toString() !== req.user.id);
    }

    await post.save();
    res.status(200).json(post);
  } catch (error) {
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

    // Check if already downvoted
    if (post.downvotes.includes(req.user.id)) {
      // Logic: Un-downvote
      post.downvotes = post.downvotes.filter((id) => id.toString() !== req.user.id);
    } else {
      // Logic: Add downvote
      post.downvotes.push(req.user.id);

      // Logic: Remove from upvotes if they previously upvoted
      post.upvotes = post.upvotes.filter((id) => id.toString() !== req.user.id);
    }

    await post.save();
    res.status(200).json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// ... existing functions ...

// @desc    Get posts for a specific community
// @route   GET /api/posts/community/:communityId
// @access  Public
const getCommunityPosts = async (req, res) => {
  try {
    const posts = await Post.find({ community: req.params.communityId })
      .populate('author', 'username')
      .populate('community', 'name')
      .sort({ createdAt: -1 }); // Newest first

    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE EXPORTS
module.exports = {
  createPost,
  getPosts,
  upvotePost,
  downvotePost,
  getCommunityPosts // <--- NEW
};

module.exports = { createPost, getPosts, upvotePost, downvotePost, getCommunityPosts};