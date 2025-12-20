import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import PostCard from '../components/posts/PostCard';
import CommunityHeader from '../components/community/CommunityHeader';
import CommunitySidebar from '../components/community/CommunitySidebar';
import CommunityHighlights from '../components/community/CommunityHighlights';
import LoginPromptModal from '../components/modals/LoginPromptModal';
import { communitiesAPI, postsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import './CommunityPage.css';

const CommunityPage = () => {
  const { communityName } = useParams();
  const { user } = useAuth();
  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [pinnedPosts, setPinnedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isJoined, setIsJoined] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [hasRequested, setHasRequested] = useState(false);
  const [isCreator, setIsCreator] = useState(false);

  useEffect(() => {
    fetchCommunity();
    fetchPosts();
  }, [communityName, user?._id]);

  const fetchCommunity = async () => {
    try {
      const response = await communitiesAPI.getByName(communityName);
      if (response.data) {
        console.log('Community fetched:', {
          name: response.data.name,
          banner: response.data.banner,
          icon: response.data.icon,
          fullData: response.data
        });
        setCommunity(response.data);
        // Check if user is creator
        if (user && response.data.creator) {
          const creatorId = typeof response.data.creator === 'object' 
            ? response.data.creator._id?.toString() 
            : response.data.creator.toString();
          setIsCreator(creatorId === user._id.toString());
        } else {
          setIsCreator(false);
        }
        // Check if user is joined
        if (user && response.data.members) {
          const userId = user._id.toString();
          const memberIds = response.data.members.map(m => {
            if (typeof m === 'string') return m;
            return m.toString ? m.toString() : (m._id ? m._id.toString() : m);
          });
          setIsJoined(memberIds.includes(userId));
        } else {
          setIsJoined(false);
        }
        // Check if user has requested to post
        if (user && response.data.postRequests) {
          const userId = user._id.toString();
          const hasRequest = response.data.postRequests.some(req => {
            const reqUserId = typeof req.user === 'object' ? req.user._id?.toString() : req.user?.toString();
            return reqUserId === userId;
          });
          setHasRequested(hasRequest);
        } else {
          setHasRequested(false);
        }
      } else {
        setError('Community not found');
      }
    } catch (err) {
      setError('Failed to load community');
      console.error('Error fetching community:', err);
    }
  };

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getAll({ 
        community: communityName,
        sort: 'new',
        limit: 25 
      });
      
      // Separate pinned posts from regular posts
      const pinned = response.data.filter(post => post.pinned);
      const regular = response.data.filter(post => !post.pinned);
      
      // Format pinned posts
      const formattedPinned = pinned.map(post => ({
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
        awards: 0,
        image: typeof post.image === 'string' ? post.image : (post.image?.url || null),
        author: post.author,
        authorId: post.authorId,
        authorAvatar: post.authorAvatar,
        flair: post.flair,
      }));
      
      setPinnedPosts(formattedPinned);
      
      // Format regular posts
      const formattedPosts = regular.map(post => ({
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
        awards: 0,
        image: typeof post.image === 'string' ? post.image : (post.image?.url || null),
        author: post.author,
        authorId: post.authorId,
        authorAvatar: post.authorAvatar,
      }));
      
      setPosts(formattedPosts);
      setError(null);
    } catch (err) {
      setError('Failed to load posts');
      console.error('Error fetching posts:', err);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }

    // Check if user is creator
    if (isCreator) {
      alert("Can't unjoin a community you created but you can always delete it");
      return;
    }

    try {
      const response = await communitiesAPI.join(communityName);
      setIsJoined(response.data.joined);
      // Refresh community data to get updated member count
      await fetchCommunity();
    } catch (error) {
      console.error('Error joining/leaving community:', error);
      alert(error.response?.data?.message || 'Failed to join/leave community');
    }
  };

  const handleRequestToPost = async () => {
    if (!user) {
      window.location.href = '/login';
      return;
    }

    try {
      await communitiesAPI.requestToPost(communityName);
      setHasRequested(true);
      alert('Request to post sent to community creator');
      // Refresh community data
      await fetchCommunity();
    } catch (error) {
      console.error('Error requesting to post:', error);
      alert(error.response?.data?.message || 'Failed to send post request');
    }
  };

  if (error && !community) {
    return (
      <MainLayout>
        <div className="community-page">
          <div className="error-message">{error}</div>
        </div>
      </MainLayout>
    );
  }

  const isRestricted = community?.restricted || false;
  // Check if user is approved to post
  const isApproved = user && community?.approvedUsers && community.approvedUsers.some(id => {
    const approvedId = typeof id === 'object' ? id._id?.toString() : id.toString();
    return approvedId === user._id.toString();
  });
  // isCreator is already declared as state above, so we use that
  const canPost = user && (!isRestricted || isCreator || isApproved);

  return (
    <MainLayout>
      <div className="community-page">
        <div className="community-header-wrapper">
          <CommunityHeader 
            community={community}
            isJoined={isJoined}
            isRestricted={isRestricted}
            canPost={canPost}
            hasRequested={hasRequested}
            onJoin={handleJoin}
            onRequestToPost={handleRequestToPost}
            onUpdate={(updatedCommunity) => {
              setCommunity(updatedCommunity);
              fetchCommunity();
            }}
          />
        </div>

        <div className="community-content-wrapper">
          <div className="community-main">
            {pinnedPosts.length > 0 && (
              <CommunityHighlights posts={pinnedPosts} />
            )}

            <div className="posts-section">
              {loading && (
                <div style={{ padding: '20px', textAlign: 'center' }}>
                  Loading posts...
                </div>
              )}
              {error && (
                <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>
                  {error}
                </div>
              )}
              {!loading && !error && posts.length === 0 && (
                <div style={{ padding: '20px', textAlign: 'center' }}>
                  No posts found in this community.
                </div>
              )}
              {!loading && !error && posts.map((post) => (
                <PostCard key={post._id} post={post} hideJoinButton={true} />
              ))}
            </div>
          </div>

          <CommunitySidebar 
            community={community} 
            onUpdate={(updatedCommunity) => {
              setCommunity(updatedCommunity);
              // Refresh posts if needed
              fetchCommunity();
            }}
          />
        </div>
      </div>
      <LoginPromptModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        message="You need to be logged in to join communities."
      />
    </MainLayout>
  );
};

export default CommunityPage;

