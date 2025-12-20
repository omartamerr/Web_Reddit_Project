import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import PostDetail from '../components/posts/PostDetail';
import CommentInput from '../components/comments/CommentInput';
import CommentList from '../components/comments/CommentList';
import LoginPromptModal from '../components/modals/LoginPromptModal';
import '../components/comments/CommentPlaceholder.css';
import { postsAPI, communitiesAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import './PostPage.css';

const PostPage = () => {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [community, setCommunity] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isJoined, setIsJoined] = useState(false);
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isCreator, setIsCreator] = useState(false);

  useEffect(() => {
    if (postId) {
      fetchPost();
    }
  }, [postId]);

  useEffect(() => {
    if (post?.subreddit) {
      fetchCommunity();
    }
  }, [post?.subreddit]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await postsAPI.getById(postId);
      if (response.data) {
        setPost(response.data);
        // Organize comments into nested structure
        if (response.data.comments) {
          const organizedComments = organizeComments(response.data.comments);
          setComments(organizedComments);
        }
      } else {
        setError('Post not found');
      }
    } catch (err) {
      console.error('Error fetching post:', err);
      setError('Failed to load post');
    } finally {
      setLoading(false);
    }
  };

  const fetchCommunity = async () => {
    try {
      const response = await communitiesAPI.getByName(post.subreddit);
      if (response.data) {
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
      }
    } catch (err) {
      console.error('Error fetching community:', err);
    }
  };

  // Organize comments into nested structure based on parentComment
  const organizeComments = (commentsArray) => {
    if (!commentsArray || !Array.isArray(commentsArray)) return [];
    
    // Helper to get parent comment ID (handles both object and string)
    const getParentId = (parentComment) => {
      if (!parentComment) return null;
      if (typeof parentComment === 'string') return parentComment;
      if (typeof parentComment === 'object' && parentComment._id) return parentComment._id.toString();
      return null;
    };
    
    // Find root comments (no parentComment)
    const rootComments = commentsArray.filter(comment => !getParentId(comment.parentComment));
    
    // Build a map of comments by ID for quick lookup
    const commentMap = new Map();
    commentsArray.forEach(comment => {
      commentMap.set(comment._id.toString(), { ...comment, replies: [] });
    });
    
    // Build nested structure
    const organized = [];
    rootComments.forEach(rootComment => {
      const root = commentMap.get(rootComment._id.toString());
      if (root) {
        // Find all replies to this comment
        const replies = commentsArray.filter(comment => {
          const parentId = getParentId(comment.parentComment);
          return parentId === root._id.toString();
        });
        root.replies = buildNestedReplies(replies, commentMap, commentsArray, getParentId);
        organized.push(root);
      }
    });
    
    return organized;
  };

  // Recursively build nested replies
  const buildNestedReplies = (replies, commentMap, allComments, getParentId) => {
    return replies.map(reply => {
      const replyObj = commentMap.get(reply._id.toString());
      if (replyObj) {
        // Find replies to this reply
        const nestedReplies = allComments.filter(comment => {
          const parentId = getParentId(comment.parentComment);
          return parentId === reply._id.toString();
        });
        replyObj.replies = buildNestedReplies(nestedReplies, commentMap, allComments, getParentId);
        return replyObj;
      }
      return reply;
    });
  };

  const handleJoinCommunity = async () => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }

    if (!post?.subreddit) return;

    // Check if user is creator
    if (isCreator) {
      alert("Can't unjoin a community you created but you can always delete it");
      return;
    }

    try {
      const response = await communitiesAPI.join(post.subreddit);
      // Refresh community data to get accurate join status and updated member count
      await fetchCommunity();
    } catch (error) {
      console.error('Error joining/leaving community:', error);
      alert(error.response?.data?.message || 'Failed to join/leave community');
    }
  };

  const handleCommentAdded = () => {
    // Refresh post to get updated comments and vote status
    fetchPost();
    setShowCommentInput(false);
  };

  // Expose function to PostDetail component
  React.useEffect(() => {
    window.postDetailCommentClick = () => {
      setShowCommentInput(true);
    };
    return () => {
      delete window.postDetailCommentClick;
    };
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="post-page">
          <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>
        </div>
      </MainLayout>
    );
  }

  if (error || !post) {
    return (
      <MainLayout>
        <div className="post-page">
          <div style={{ padding: '40px', textAlign: 'center' }}>{error || 'Post not found'}</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="post-page">
        <div className="post-page-wrapper">
          <div className="post-page-main-content">
            {/* Post Detail */}
            <PostDetail post={post} />

            {/* Comment Input - Hidden by default, shown when clicking comment button or placeholder */}
            {user && (
              <>
                {!showCommentInput ? (
                  <div 
                    className="comment-input-placeholder"
                    onClick={() => setShowCommentInput(true)}
                  >
                    <div className="comment-placeholder-icon">
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path d="M10 2C5.58 2 2 5.58 2 10c0 1.54.41 2.98 1.13 4.22L1 19l4.78-1.13C7.02 18.59 8.46 19 10 19c4.42 0 8-3.58 8-8s-3.58-8-8-8z" fill="currentColor" opacity="0.5"/>
                      </svg>
                    </div>
                    <span className="comment-placeholder-text">Join the conversation</span>
                  </div>
                ) : (
                  <CommentInput postId={postId} onCommentAdded={handleCommentAdded} onCancel={() => setShowCommentInput(false)} />
                )}
              </>
            )}

            {/* Comments List */}
            <CommentList comments={comments} postId={postId} onCommentAdded={handleCommentAdded} />
          </div>

          {/* Community Sidebar */}
          {community && (
            <aside className="post-page-sidebar">
              <div className="sidebar-card">
                <div className="community-info-header">
                  <div className="community-header-with-join">
                    <div className="community-icon-small">
                      {community.icon?.url ? (
                        <img src={community.icon.url} alt={community.name} />
                      ) : (
                        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                          <circle cx="20" cy="20" r="20" fill="#FF4500" />
                          <circle cx="20" cy="14" r="4" fill="white" />
                          <path d="M12 26 Q20 32 28 26" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" />
                        </svg>
                      )}
                    </div>
                    <div className="community-title-section">
                      <Link to={`/r/${community.name}`} className="community-name-link">
                        r/{community.name}
                      </Link>
                    </div>
                    {user && !isCreator && (
                      <button 
                        className={`community-join-button ${isJoined ? 'joined' : ''}`}
                        onClick={handleJoinCommunity}
                      >
                        {isJoined ? 'Joined' : 'Join'}
                      </button>
                    )}
                  </div>
                  <p className="community-description">{community.description || 'No description available.'}</p>
                </div>

                <div className="community-meta">
                  <div className="meta-item">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M8 0L3 5h3v6h4V5h3L8 0z" fill="currentColor"/>
                    </svg>
                    <span>Created {formatDate(community.createdAt)}</span>
                  </div>
                  <div className="meta-item">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                    </svg>
                    <span>{community.restricted ? 'Restricted' : 'Public'}</span>
                  </div>
                </div>

                <div className="sidebar-divider"></div>

                <div className="creator-section">
                  <div className="section-label">CREATOR</div>
                  {community.creator && (
                    <div 
                      className="creator-info clickable"
                      onClick={() => {
                        if (community.creator?.username) {
                          navigate(`/u/${community.creator.username}`);
                        }
                      }}
                    >
                      <div className="creator-avatar">
                        {community.creator.avatar?.url ? (
                          <img 
                            src={community.creator.avatar.url} 
                            alt={community.creator.username || 'Creator'} 
                            className="creator-avatar-img"
                          />
                        ) : (
                          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                            <circle cx="16" cy="16" r="16" fill="#FFB8C0"/>
                            <circle cx="16" cy="12" r="4" fill="#8B4513"/>
                            <path d="M8 20 Q16 26 24 20" stroke="#8B4513" strokeWidth="2" fill="none" strokeLinecap="round"/>
                          </svg>
                        )}
                      </div>
                      <div className="creator-details">
                        <div className="creator-username">u/{community.creator.username || 'Unknown'}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </aside>
          )}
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

export default PostPage;

