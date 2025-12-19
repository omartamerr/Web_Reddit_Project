const mongoose = require('mongoose');
require('dotenv').config();

const Post = require('../models/Post');
const Comment = require('../models/Comment');

const initializeVotes = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Initialize all post votes to empty arrays
    const posts = await Post.find({});
    let updatedPosts = 0;
    for (const post of posts) {
      if (!Array.isArray(post.upvotes)) {
        post.upvotes = [];
      }
      if (!Array.isArray(post.downvotes)) {
        post.downvotes = [];
      }
      await post.save();
      updatedPosts++;
    }
    console.log(`Initialized votes for ${updatedPosts} posts`);

    // Initialize all comment votes to empty arrays
    const comments = await Comment.find({});
    let updatedComments = 0;
    for (const comment of comments) {
      if (!Array.isArray(comment.upvotes)) {
        comment.upvotes = [];
      }
      if (!Array.isArray(comment.downvotes)) {
        comment.downvotes = [];
      }
      await comment.save();
      updatedComments++;
    }
    console.log(`Initialized votes for ${updatedComments} comments`);

    console.log('Vote initialization complete!');
    process.exit(0);
  } catch (error) {
    console.error('Error initializing votes:', error);
    process.exit(1);
  }
};

initializeVotes();


