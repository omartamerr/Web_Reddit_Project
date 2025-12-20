import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import PostCard from '../components/posts/PostCard';
import ProfileHeader from '../components/profile/ProfileHeader';
import ProfileTabs from '../components/profile/ProfileTabs';
import ProfileSidebar from '../components/profile/ProfileSidebar';
import CommentCard from '../components/profile/CommentCard';
import { useAuth } from '../contexts/AuthContext';
import { postsAPI, commentsAPI, authAPI } from '../services/api';
import './ProfilePage.css';

const ProfilePage = () => {
  const { username } = useParams();
  const { user } = useAuth();
  const [profileUser, setProfileUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [upvoted, setUpvoted] = useState([]);
  const [downvoted, setDownvoted] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const isOwnProfile = user && username === user.username;

  useEffect(() => {
    // Reset profileUser when username changes to prevent stale data
    setProfileUser(null);
    fetchProfileData();
  }, [username]); // Only refresh when URL username changes

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      if (isOwnProfile && user) {
        setProfileUser({
          _id: user._id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
          banner: user.banner,
          bio: user.bio,
          createdAt: user.createdAt || new Date(),
        });
      } else {
        // Fetch user data from API
        try {
          const response = await authAPI.searchUsers(username);
          const foundUser = response.data.find(u => u.username === username);
          if (foundUser) {
            setProfileUser({
              _id: foundUser._id,
              username: foundUser.username,
              email: foundUser.email || '',
              avatar: foundUser.avatar || null,
              banner: foundUser.banner || null,
              bio: foundUser.bio || '',
              createdAt: foundUser.createdAt || new Date(),
            });
          } else {
            setError('User not found');
            setProfileUser(null);
          }
        } catch (apiErr) {
          console.error('Error fetching user from API:', apiErr);
          setError('Failed to load profile');
          setProfileUser(null);
        }
      }
    } catch (err) {
      setError('Failed to load profile');
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  // Update profileUser when user data changes (for bio/gender/avatar/banner updates)
  // This doesn't reset content arrays, only updates the profile display
  // IMPORTANT: Only update if viewing own profile AND username matches
  useEffect(() => {
    if (isOwnProfile && user && profileUser && username === user.username && profileUser._id === user._id) {
      // Check if banner actually changed by comparing URLs
      const currentBannerUrl = profileUser?.banner?.url || null;
      const newBannerUrl = user?.banner?.url || null;
      const bannerChanged = currentBannerUrl !== newBannerUrl;
      
      // Check if avatar actually changed
      const currentAvatarUrl = profileUser?.avatar?.url || null;
      const newAvatarUrl = user?.avatar?.url || null;
      const avatarChanged = currentAvatarUrl !== newAvatarUrl;
      
      // Only update if something actually changed
      if (bannerChanged || avatarChanged || profileUser.bio !== user.bio || profileUser.gender !== user.gender) {
        setProfileUser(prev => ({
          ...prev,
          username: user.username,
          bio: user.bio,
          gender: user.gender,
          avatar: user.avatar,
          banner: user.banner,
        }));
      }
    }
  }, [user?.username, user?.bio, user?.gender, user?.avatar?.url, user?.banner?.url, isOwnProfile, username, user?._id, profileUser?._id, profileUser?.banner?.url, profileUser?.avatar?.url]);

  const fetchUserPosts = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getAll({ author: username, limit: 25 });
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
        awards: 0,
        image: typeof post.image === 'string' ? post.image : (post.image?.url || null),
        author: post.author,
      }));
      setPosts(formattedPosts);
      setError(null);
    } catch (err) {
      console.error('Error fetching user posts:', err);
      setPosts([]);
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserComments = async () => {
    try {
      setLoading(true);
      const response = await commentsAPI.getByAuthor(username);
      setComments(response.data || []);
    } catch (err) {
      console.error('Error fetching user comments:', err);
      setComments([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserUpvoted = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getAll({ upvotedBy: username, limit: 25 });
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
        awards: 0,
        image: typeof post.image === 'string' ? post.image : (post.image?.url || null),
        author: post.author,
      }));
      setUpvoted(formattedPosts);
      setError(null);
    } catch (err) {
      console.error('Error fetching upvoted posts:', err);
      setUpvoted([]);
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserDownvoted = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getAll({ downvotedBy: username, limit: 25 });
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
        awards: 0,
        image: typeof post.image === 'string' ? post.image : (post.image?.url || null),
        author: post.author,
      }));
      setDownvoted(formattedPosts);
      setError(null);
    } catch (err) {
      console.error('Error fetching downvoted posts:', err);
      setDownvoted([]);
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Always fetch when switching tabs
    if (activeTab === 'overview' || activeTab === 'posts') {
      fetchUserPosts();
    } else if (activeTab === 'comments') {
      fetchUserComments();
    } else if (activeTab === 'upvoted') {
      fetchUserUpvoted();
    } else if (activeTab === 'downvoted') {
      fetchUserDownvoted();
    }
  }, [activeTab, username]);

  const renderContent = () => {
    let content = [];
    let isLoading = false;
    
    if (activeTab === 'overview' || activeTab === 'posts') {
      content = posts;
      isLoading = loading;
    } else if (activeTab === 'comments') {
      content = comments;
      isLoading = loading;
    } else if (activeTab === 'upvoted') {
      content = upvoted;
      isLoading = loading;
    } else if (activeTab === 'downvoted') {
      content = downvoted;
      isLoading = loading;
    }

    if (isLoading) {
      return <div className="profile-loading">Loading...</div>;
    }

    if (error) {
      return <div className="profile-error">{error}</div>;
    }

    if (content.length === 0) {
      return (
        <div className="profile-empty">
          {activeTab === 'overview' && 'No content yet'}
          {activeTab === 'posts' && 'No posts yet'}
          {activeTab === 'comments' && 'No comments yet'}
          {activeTab === 'upvoted' && 'No upvoted posts yet'}
          {activeTab === 'downvoted' && 'No downvoted posts yet'}
        </div>
      );
    }

    if (activeTab === 'comments') {
      return (
        <div className="profile-comments">
          {content.map((comment) => (
            <CommentCard key={comment._id} comment={comment} />
          ))}
        </div>
      );
    }

    return (
      <div className="profile-posts">
        {content.map((post) => (
          <PostCard key={post._id} post={post} />
        ))}
      </div>
    );
  };

  if (loading && !profileUser) {
    return (
      <MainLayout>
        <div className="profile-page">
          <div className="profile-loading">Loading profile...</div>
        </div>
      </MainLayout>
    );
  }

  if (!profileUser) {
    return (
      <MainLayout>
        <div className="profile-page">
          <div className="profile-error">User not found</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="profile-page">
        <div className="profile-main">
          <ProfileHeader 
            user={profileUser} 
            isOwnProfile={isOwnProfile}
            onAvatarUpdate={(avatarData) => {
              if (avatarData && profileUser) {
                // Update profileUser state immediately
                setProfileUser(prev => ({
                  ...prev,
                  avatar: {
                    url: avatarData.url,
                    publicId: avatarData.publicId
                  }
                }));
              }
            }}
          />
          <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} isOwnProfile={isOwnProfile} />
          <div className="profile-content">
            {renderContent()}
          </div>
        </div>
        <ProfileSidebar 
          user={profileUser} 
          isOwnProfile={isOwnProfile}
          onBannerUpdate={(bannerData) => {
            if (bannerData && profileUser) {
              // Update profileUser state immediately using functional update
              setProfileUser(prev => ({
                ...prev,
                banner: {
                  url: bannerData.url,
                  publicId: bannerData.publicId
                }
              }));
            }
          }}
        />
      </div>
    </MainLayout>
  );
};

export default ProfilePage;

