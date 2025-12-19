const Comment = require('../models/Comment');
const Post = require('../models/Post');

// @desc    Add a comment to a post
// @route   POST /api/comments/:postId
// @access  Private
const createComment = async (req, res) => {
  try {
    const { content } = req.body;
    const postId = req.params.postId;

    // 1. Check if post exists
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // 2. Create the Comment document
    const comment = await Comment.create({
      content,
      post: postId,
      author: req.user.id
    });

    // 3. Add the comment ID to the Post's "comments" array
    post.comments.push(comment._id);
    await post.save();

    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get comments for a specific post
// @route   GET /api/comments/:postId
// @access  Public
const getPostComments = async (req, res) => {
  try {
    const postId = req.params.postId;

    // Find all comments belonging to this post, and show the author's username
    const comments = await Comment.find({ post: postId })
      .populate('author', 'username')
      .sort({ createdAt: -1 }); // Newest first

    res.status(200).json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createComment,
  getPostComments
};