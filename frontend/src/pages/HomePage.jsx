import React, { useState, useEffect } from 'react';
import MainLayout from '../components/layout/MainLayout';
import PostCard from '../components/posts/PostCard';
import { postsAPI } from '../services/api';
import './HomePage.css';

const HomePage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getAll({ sort: 'new', limit: 25 });
      // Map API data to PostCard format
      const formattedPosts = response.data.map(post => {
        // Handle both string and object formats for image
        let imageUrl = null;
        if (post.image) {
          if (typeof post.image === 'string') {
            imageUrl = post.image;
          } else if (post.image.url) {
            imageUrl = post.image.url;
          }
        }
        
        return {
          _id: post._id,
          subreddit: post.subreddit,
          subredditIcon: post.subredditIcon,
          timeAgo: post.timeAgo,
          title: post.title,
          upvotes: post.upvotes,
          downvotes: post.downvotes,
          userUpvoted: post.userUpvoted || false,
          userDownvoted: post.userDownvoted || false,
          comments: post.comments,
          awards: 0, // Can be added later
          image: imageUrl,
          author: post.author,
          authorId: post.authorId,
          authorAvatar: post.authorAvatar,
        };
      });
      setPosts(formattedPosts);
      setError(null);
    } catch (err) {
      // Check if it's a network error (backend not running)
      if (err.code === 'ERR_NETWORK' || err.message.includes('Network Error')) {
        setError('Cannot connect to server. Make sure the backend is running on http://localhost:5000');
      } else {
        const errorMessage = err.response?.data?.message || err.message || 'Failed to load posts';
        setError(errorMessage);
      }
      console.error('Error fetching posts:', err);
      console.error('Error details:', {
        message: err.message,
        code: err.code,
        response: err.response?.data,
        status: err.response?.status,
        url: err.config?.url,
        baseURL: err.config?.baseURL,
      });
      // Set empty array on error to show fallback message
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="home-page">
        {/* Main Posts */}
        <div className="posts-section">
          {loading && <div style={{ padding: '20px', textAlign: 'center' }}>Loading posts...</div>}
          {error && <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>{error}</div>}
          {!loading && !error && posts.length === 0 && (
            <div style={{ padding: '20px', textAlign: 'center' }}>No posts found. Create a post to get started!</div>
          )}
          {!loading && !error && posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      </div>
    </MainLayout>
  );
};

export default HomePage;
