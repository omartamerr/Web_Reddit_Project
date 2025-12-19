import React, { useState, useEffect } from 'react';
import MainLayout from '../components/layout/MainLayout';
import TrendingCard from '../components/posts/TrendingCard';
import PostCard from '../components/posts/PostCard';
import { postsAPI } from '../services/api';
import './PopularPage.css';

const PopularPage = () => {
  const [posts, setPosts] = useState([]);
  const [trendingPosts, setTrendingPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPosts();
    fetchTrendingPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getAll({ sort: 'best', limit: 25 });
      // Map API data to PostCard format
      const formattedPosts = response.data.map(post => ({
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
        image: typeof post.image === 'string' ? post.image : (post.image?.url || null),
        author: post.author,
        authorId: post.authorId,
      }));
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
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrendingPosts = async () => {
    try {
      // Get more posts than needed to randomize selection
      const response = await postsAPI.getAll({ sort: 'hot', limit: 100 });
      
      // Filter posts that have valid images
      const postsWithImages = response.data.filter(post => {
        if (!post.image) return false;
        const imageUrl = typeof post.image === 'string' ? post.image : (post.image?.url || null);
        // Ensure we have a valid URL
        return imageUrl && imageUrl.trim() !== '' && imageUrl !== 'null' && imageUrl !== 'undefined';
      });
      
      // If we have at least 4 posts with images, randomize and select 4
      if (postsWithImages.length >= 4) {
        const shuffled = [...postsWithImages].sort(() => Math.random() - 0.5);
        const selectedPosts = shuffled.slice(0, 4);
        
        const formatted = selectedPosts.map(post => {
          const imageUrl = typeof post.image === 'string' ? post.image : (post.image?.url || null);
          return {
            _id: post._id,
            title: post.title,
            subreddit: post.subreddit,
            description: post.content?.substring(0, 50) + '...' || '',
            source: `r/${post.subreddit}`,
            additionalSources: 'and more',
            icon: '🌐',
            backgroundImage: imageUrl,
          };
        });
        setTrendingPosts(formatted);
      } else {
        // If we don't have enough posts with images, just use what we have
        const formatted = postsWithImages.slice(0, Math.min(4, postsWithImages.length)).map(post => {
          const imageUrl = typeof post.image === 'string' ? post.image : (post.image?.url || null);
          return {
            _id: post._id,
            title: post.title,
            subreddit: post.subreddit,
            description: post.content?.substring(0, 50) + '...' || '',
            source: `r/${post.subreddit}`,
            additionalSources: 'and more',
            icon: '🌐',
            backgroundImage: imageUrl,
          };
        });
        setTrendingPosts(formatted);
      }
    } catch (err) {
      console.error('Error fetching trending posts:', err);
      setTrendingPosts([]);
    }
  };

  return (
    <MainLayout>
      <div className="popular-page">
        {/* Trending Section - Horizontal Scroll */}
        <div className="trending-section">
          <div className="trending-scroll">
            {trendingPosts.map((post) => (
              <TrendingCard key={post._id || post.title} post={post} />
            ))}
          </div>
        </div>

        {/* Main Posts */}
        <div className="posts-section">
          {loading && <div style={{ padding: '20px', textAlign: 'center' }}>Loading posts...</div>}
          {error && <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>{error}</div>}
          {!loading && !error && posts.length === 0 && (
            <div style={{ padding: '20px', textAlign: 'center' }}>No posts found.</div>
          )}
          {!loading && !error && posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      </div>
    </MainLayout>
  );
};

export default PopularPage;

