const Comment = require('../models/Comment');
const Post = require('../models/Post');
const Notification = require('../models/Notification');

// Helper function to get time ago
const getTimeAgo = (date) => {
  if (!date) return 'now';
  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return `${seconds}sec ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks}w ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  const years = Math.floor(days / 365);
  return `${years}y ago`;
};

// @desc    Create a new comment
// @route   POST /api/comments/:postId
// @access  Private
const createComment = async (req, res) => {
  try {
    const { content, parentComment } = req.body;
    const { postId } = req.params;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Comment content is required' });
    }

    // Verify post exists
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Verify parent comment exists if provided
    if (parentComment) {
      const parent = await Comment.findById(parentComment);
      if (!parent) {
        return res.status(404).json({ message: 'Parent comment not found' });
      }
    }

    const comment = await Comment.create({
      content: content.trim(),
      author: req.user.id,
      post: postId,
      parentComment: parentComment || null,
      image: req.body.image ? {
        url: req.body.image.url || null,
        publicId: req.body.image.publicId || null,
      } : null,
    });

    // Add comment to post's comments array
    await Post.findByIdAndUpdate(postId, {
      $push: { comments: comment._id }
    });

    // Populate and return
    const populatedComment = await Comment.findById(comment._id)
      .populate('author', 'username avatar')
      .populate('parentComment', 'author')
      .populate('post', 'author');

    // Notify post author if not the comment author
    if (populatedComment.post && populatedComment.post.author) {
      const postAuthorId = populatedComment.post.author._id || populatedComment.post.author;
      if (postAuthorId.toString() !== req.user.id.toString()) {
        await Notification.create({
          user: postAuthorId,
          type: 'comment',
          post: postId,
          comment: comment._id,
          fromUser: req.user.id,
        });
      }
    }

    const commentObj = populatedComment.toObject();
    res.status(201).json({
      ...commentObj,
      timeAgo: getTimeAgo(populatedComment.createdAt),
      upvotes: commentObj.upvotes ? commentObj.upvotes.length : 0,
      downvotes: commentObj.downvotes ? commentObj.downvotes.length : 0,
      userUpvoted: false,
      userDownvoted: false,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all comments for a post or by user
// @route   GET /api/comments/:postId
// @route   GET /api/comments?author=userId
// @access  Public
const getComments = async (req, res) => {
  try {
    const { postId } = req.params;
    const { author } = req.query;

    let query = {};
    if (postId && postId !== 'undefined') {
      query.post = postId;
    }
    if (author) {
      const User = require('../models/User');
      const authorDoc = await User.findOne({ username: author });
      if (authorDoc) {
        query.author = authorDoc._id;
      } else {
        return res.status(200).json([]);
      }
    }

    const comments = await Comment.find(query)
      .populate('author', 'username avatar')
      .populate({
        path: 'post',
        select: 'title',
        populate: {
          path: 'community',
          select: 'name'
        }
      })
      .populate('parentComment', 'author')
      .sort({ createdAt: -1 })
      .limit(parseInt(req.query.limit) || 100);

    const userId = req.user?.id?.toString();
    const formattedComments = comments.map(comment => {
      const commentObj = comment.toObject();
      // Check if user has voted
      const userUpvoted = userId && commentObj.upvotes && commentObj.upvotes.some(id => id.toString() === userId);
      const userDownvoted = userId && commentObj.downvotes && commentObj.downvotes.some(id => id.toString() === userId);
      
      return {
        _id: commentObj._id,
        content: commentObj.content,
        author: commentObj.author?.username || 'Unknown',
        authorId: commentObj.author?._id || commentObj.author || null,
        authorAvatar: commentObj.author?.avatar?.url || null,
        timeAgo: getTimeAgo(comment.createdAt),
        postTitle: commentObj.post?.title || null,
        postId: commentObj.post?._id ? commentObj.post._id.toString() : null,
        subreddit: commentObj.post?.community?.name || null,
        image: commentObj.image?.url || null,
        upvotes: commentObj.upvotes ? commentObj.upvotes.length : 0,
        downvotes: commentObj.downvotes ? commentObj.downvotes.length : 0,
        userUpvoted: userUpvoted || false,
        userDownvoted: userDownvoted || false,
        createdAt: commentObj.createdAt,
        parentComment: commentObj.parentComment,
        replies: commentObj.replies || [],
      };
    });

    res.status(200).json(formattedComments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id)
      .populate('author');

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Check if user is the author
    if (comment.author._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    // Remove comment from post's comments array
    await Post.findByIdAndUpdate(comment.post, {
      $pull: { comments: comment._id }
    });

    // Delete the comment
    await Comment.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Comment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upvote a comment
// @route   PUT /api/comments/:id/upvote
// @access  Private
const upvoteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const userId = req.user.id;
    const hasUpvoted = comment.upvotes && comment.upvotes.some(id => id.toString() === userId.toString());
    const hasDownvoted = comment.downvotes && comment.downvotes.some(id => id.toString() === userId.toString());

    if (!comment.upvotes) comment.upvotes = [];
    if (!comment.downvotes) comment.downvotes = [];

    if (hasUpvoted) {
      // Remove upvote
      comment.upvotes = comment.upvotes.filter(id => id.toString() !== userId.toString());
    } else {
      // Add upvote and remove downvote if exists
      if (!comment.upvotes.some(id => id.toString() === userId.toString())) {
        comment.upvotes.push(userId);
      }
      comment.downvotes = comment.downvotes.filter(id => id.toString() !== userId.toString());
    }

    await comment.save();
    res.status(200).json({
      upvotes: comment.upvotes.length,
      downvotes: comment.downvotes.length,
      userUpvoted: comment.upvotes.some(id => id.toString() === userId.toString()),
      userDownvoted: comment.downvotes.some(id => id.toString() === userId.toString()),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Downvote a comment
// @route   PUT /api/comments/:id/downvote
// @access  Private
const downvoteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const userId = req.user.id;
    const hasDownvoted = comment.downvotes && comment.downvotes.some(id => id.toString() === userId.toString());
    const hasUpvoted = comment.upvotes && comment.upvotes.some(id => id.toString() === userId.toString());

    if (!comment.upvotes) comment.upvotes = [];
    if (!comment.downvotes) comment.downvotes = [];

    if (hasDownvoted) {
      // Remove downvote
      comment.downvotes = comment.downvotes.filter(id => id.toString() !== userId.toString());
    } else {
      // Add downvote and remove upvote if exists
      if (!comment.downvotes.some(id => id.toString() === userId.toString())) {
        comment.downvotes.push(userId);
      }
      comment.upvotes = comment.upvotes.filter(id => id.toString() !== userId.toString());
    }

    await comment.save();
    res.status(200).json({
      upvotes: comment.upvotes.length,
      downvotes: comment.downvotes.length,
      userUpvoted: comment.upvotes.some(id => id.toString() === userId.toString()),
      userDownvoted: comment.downvotes.some(id => id.toString() === userId.toString()),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createComment,
  getComments,
  deleteComment,
  upvoteComment,
  downvoteComment,
};

