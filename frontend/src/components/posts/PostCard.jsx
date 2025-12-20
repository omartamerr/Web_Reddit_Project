import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './PostCard.css';
import UpVoteIcon from '../../assets/images/icons/Up-Vote.png';
import DownVoteIcon from '../../assets/images/icons/Down-Vote.png';
import CommentIcon from '../../assets/images/icons/Comment.svg';
import ShareIcon from '../../assets/images/icons/Share.png';
import ThreeDotsIcon from '../../assets/images/icons/three-dots.svg';
import ReactButton from '../common/ReactButton';
import { postsAPI, communitiesAPI } from '../../services/api';
import LoginPromptModal from '../modals/LoginPromptModal';

const PostCard = ({ post, onUpdate, hideJoinButton = false }) => {
  const { user } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [upvoted, setUpvoted] = useState(post?.userUpvoted || false);
  const [downvoted, setDownvoted] = useState(post?.userDownvoted || false);
  const [localUpvotes, setLocalUpvotes] = useState(post?.upvotes || 0);
  const [localDownvotes, setLocalDownvotes] = useState(post?.downvotes || 0);
  const [isJoined, setIsJoined] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCreator, setIsCreator] = useState(false);
  
  const {
    _id,
    subreddit = 'AskReddit',
    timeAgo = '9 hours ago',
    title = 'Who was the smartest person in history?',
    upvotes = 2600,
    downvotes = 0,
    comments = 0,
    awards = 0,
    author = 'username',
    authorId = null,
    authorAvatar = null,
    suggested = false,
    image: imageProp = null,
    video = null,
    subredditIcon: subredditIconProp = null,
  } = post || {};

  // Check if current user is the post author
  // Check multiple possible formats for author ID
  const getAuthorId = () => {
    if (post?.authorId) {
      return post.authorId.toString();
    }
    if (authorId) {
      return authorId.toString();
    }
    if (post?.author?._id) {
      return post.author._id.toString();
    }
    if (typeof post?.author === 'object' && post?.author?._id) {
      return post.author._id.toString();
    }
    return null;
  };

  const authorIdStr = getAuthorId();
  const userIdStr = user?._id?.toString();
  const isAuthor = user && _id && authorIdStr && userIdStr && authorIdStr === userIdStr;

  // Ensure image is always a string URL (handle both object and string)
  const image = typeof imageProp === 'string' ? imageProp : (imageProp?.url || null);
  
  // Ensure subredditIcon is always a string URL (handle both object and string)
  const subredditIcon = typeof subredditIconProp === 'string' ? subredditIconProp : (subredditIconProp?.url || null);

  // Update vote state when post prop changes
  React.useEffect(() => {
    if (post) {
      setUpvoted(post.userUpvoted === true);
      setDownvoted(post.userDownvoted === true);
      setLocalUpvotes(post.upvotes || 0);
      setLocalDownvotes(post.downvotes || 0);
    }
  }, [post?._id, post?.userUpvoted, post?.userDownvoted, post?.upvotes, post?.downvotes]);

  // Debug: Log image URL if present
  React.useEffect(() => {
    if (image) {
      console.log('PostCard image URL:', image);
    }
  }, [image]);

  // Use local state if available, otherwise use props
  // Handle case where upvotes/downvotes might be 0 (falsy)
  const currentUpvotes = localUpvotes !== undefined && localUpvotes !== null ? localUpvotes : (upvotes !== undefined ? upvotes : 0);
  const currentDownvotes = localDownvotes !== undefined && localDownvotes !== null ? localDownvotes : (downvotes !== undefined ? downvotes : 0);

  // Calculate net votes (upvotes - downvotes)
  const netVotes = currentUpvotes - currentDownvotes;
  const formatVotes = (votes) => {
    const absVotes = Math.abs(votes);
    if (absVotes >= 1000) {
      const formatted = (absVotes / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
      return votes < 0 ? `-${formatted}` : formatted;
    }
    return votes.toString();
  };

  const formatComments = (count) => {
    if (typeof count === 'string') return count;
    if (count >= 1000) {
      return (count / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    return count.toString();
  };

  const handleUpvote = async (e) => {
    e.stopPropagation();
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    if (!_id) {
      // If no ID, just toggle local state (for dummy data)
      if (upvoted) {
        setUpvoted(false);
        setLocalUpvotes(prev => prev - 1);
      } else {
        setUpvoted(true);
        setDownvoted(false);
        setLocalUpvotes(prev => prev + 1);
        setLocalDownvotes(prev => prev > 0 ? prev - 1 : 0);
      }
      return;
    }

    try {
      const response = await postsAPI.upvote(_id);
      setLocalUpvotes(response.data.upvotes);
      setLocalDownvotes(response.data.downvotes);
      setUpvoted(response.data.userUpvoted || false);
      setDownvoted(response.data.userDownvoted || false);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error upvoting:', error);
      if (error.response?.status === 401) {
        setShowLoginModal(true);
      }
    }
  };

  const handleDownvote = async (e) => {
    e.stopPropagation();
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    if (!_id) {
      // If no ID, just toggle local state (for dummy data)
      if (downvoted) {
        setDownvoted(false);
        setLocalDownvotes(prev => prev - 1);
      } else {
        setDownvoted(true);
        setUpvoted(false);
        setLocalDownvotes(prev => prev + 1);
        setLocalUpvotes(prev => prev > 0 ? prev - 1 : 0);
      }
      return;
    }

    try {
      const response = await postsAPI.downvote(_id);
      setLocalUpvotes(response.data.upvotes);
      setLocalDownvotes(response.data.downvotes);
      setDownvoted(response.data.userDownvoted || false);
      setUpvoted(response.data.userUpvoted || false);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error downvoting:', error);
      if (error.response?.status === 401) {
        setShowLoginModal(true);
      }
    }
  };

  const handlePostClick = () => {
    if (_id) {
      window.location.href = `/post/${_id}`;
    }
  };

  const handleButtonClick = (e) => {
    e.stopPropagation();
  };

  const handleCommentClick = (e) => {
    e.stopPropagation();
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    if (_id) {
      window.location.href = `/post/${_id}`;
    }
  };

  const handleMenuToggle = (e) => {
    e.stopPropagation();
    setIsMenuOpen(!isMenuOpen);
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      setIsDeleting(true);
      await postsAPI.delete(_id);
      if (onUpdate) {
        onUpdate();
      } else {
        // If no onUpdate callback, reload the page
        window.location.reload();
      }
    } catch (error) {
      console.error('Error deleting post:', error);
      alert(error.response?.data?.message || 'Failed to delete post');
    } finally {
      setIsDeleting(false);
      setIsMenuOpen(false);
    }
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMenuOpen && !event.target.closest('.post-menu-wrapper')) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  const handleImageClick = (e) => {
    e.stopPropagation();
  };

  // Check if user is joined to this community and if user is creator
  useEffect(() => {
    if (user && subreddit) {
      const checkJoined = async () => {
        try {
          const response = await communitiesAPI.getByName(subreddit);
          if (response.data) {
            // Check if user is creator
            if (response.data.creator) {
              const creatorId = typeof response.data.creator === 'object' 
                ? response.data.creator._id?.toString() 
                : response.data.creator.toString();
              setIsCreator(creatorId === user._id.toString());
            } else {
              setIsCreator(false);
            }
            
            // Check if user is joined
            if (response.data.members) {
              // Handle both string IDs and object IDs
              const memberIds = response.data.members.map(m => {
                if (typeof m === 'string') return m;
                return m.toString ? m.toString() : m._id?.toString();
              });
              setIsJoined(memberIds.includes(user._id));
            } else {
              setIsJoined(false);
            }
          } else {
            setIsJoined(false);
            setIsCreator(false);
          }
        } catch (err) {
          console.error('Error checking join status:', err);
          setIsJoined(false);
          setIsCreator(false);
        }
      };
      checkJoined();
    } else {
      setIsJoined(false);
      setIsCreator(false);
    }
  }, [user, subreddit]);

  const handleJoin = async (e) => {
    e.stopPropagation();
    if (!user) {
      setShowLoginModal(true);
      return;
    }

    if (!subreddit) return;

    // Check if user is creator
    if (isCreator) {
      alert("Can't unjoin a community you created but you can always delete it");
      return;
    }

    try {
      setIsJoining(true);
      const response = await communitiesAPI.join(subreddit);
      // Refresh community data to get accurate join status
      const communityResponse = await communitiesAPI.getByName(subreddit);
      if (communityResponse.data && communityResponse.data.members) {
        const memberIds = communityResponse.data.members.map(m => {
          if (typeof m === 'string') return m;
          return m.toString ? m.toString() : m._id?.toString();
        });
        setIsJoined(memberIds.includes(user._id));
      } else {
        setIsJoined(response.data.joined);
      }
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error joining/leaving community:', error);
      alert(error.response?.data?.message || 'Failed to join/leave community');
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <article className="post-card" onClick={handlePostClick}>
      <div className="post-content">
        <div className="post-header">
          <div className="subreddit-info">
            {hideJoinButton ? (
              // Show author info on community page
              <>
                {authorAvatar ? (
                  <img src={authorAvatar} alt={author} className="subreddit-icon author-avatar" />
                ) : (
                  <div className="subreddit-icon default-icon author-avatar">
                    <span>{author?.[0]?.toUpperCase() || 'U'}</span>
                  </div>
                )}
                <Link to={`/u/${author}`} className="subreddit-link" onClick={handleButtonClick}>u/{author}</Link>
                <span className="post-meta">•</span>
                <span className="post-meta">{timeAgo}</span>
              </>
            ) : (
              // Show community info on other pages
              <>
                {subredditIcon ? (
                  <img src={subredditIcon} alt={subreddit} className="subreddit-icon" />
                ) : (
                  <div className="subreddit-icon default-icon">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <circle cx="10" cy="10" r="10" fill="#FF4500" />
                      <circle cx="10" cy="7" r="2" fill="white" />
                      <path d="M6 13 Q10 16 14 13" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                    </svg>
                  </div>
                )}
                <Link to={`/r/${subreddit}`} className="subreddit-link" onClick={handleButtonClick}>r/{subreddit}</Link>
              </>
            )}
          </div>
          <div className="post-header-right">
            {user && !hideJoinButton && !isCreator && (
              <button 
                className={`join-button ${isJoined ? 'joined' : ''}`} 
                onClick={handleJoin}
                disabled={isJoining}
              >
                {isJoining ? '...' : (isJoined ? 'Joined' : 'Join')}
              </button>
            )}
            <div className="post-menu-wrapper">
              <button 
                className="menu-button" 
                aria-label="More options" 
                onClick={handleMenuToggle}
              >
                <img src={ThreeDotsIcon} alt="Menu" className="menu-icon" />
              </button>
              {isMenuOpen && (
                <div className="post-menu-dropdown" onClick={(e) => e.stopPropagation()}>
                  <button 
                    className={`post-menu-item delete-menu-item ${!isAuthor ? 'disabled' : ''}`}
                    onClick={isAuthor ? handleDelete : undefined}
                    disabled={!isAuthor || isDeleting}
                  >
                    {isDeleting ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <h2 className="post-title">
          <Link to={_id ? `/post/${_id}` : '#'} onClick={(e) => e.stopPropagation()}>{title}</Link>
        </h2>
        {image && (
          <div className="post-image-container" onClick={handleImageClick}>
            <div className="post-image-wrapper" style={{ '--image-bg': `url(${image})` }}>
              <img 
                src={image} 
                alt={title} 
                className={`post-image ${imageLoaded ? 'loaded' : ''}`}
                onLoad={() => {
                  setImageLoaded(true);
                  console.log('Image loaded successfully:', image);
                }}
                onError={(e) => {
                  console.error('Failed to load image:', image, e);
                  // Don't hide, show error placeholder instead
                  e.target.style.opacity = '0.5';
                }}
              />
            </div>
          </div>
        )}
        {video && (
          <div className="post-video" onClick={handleImageClick}>
            <video controls>
              <source src={video} type="video/mp4" />
            </video>
          </div>
        )}
        <div className="post-actions" onClick={handleButtonClick}>
          <div className="vote-container">
            <button 
              className={`vote-button upvote ${upvoted ? 'active' : ''}`} 
              aria-label="Upvote"
              onClick={handleUpvote}
            >
              <img src={UpVoteIcon} alt="Upvote" className="vote-icon" />
            </button>
            <span className="vote-count">{formatVotes(netVotes)}</span>
            <button 
              className={`vote-button downvote ${downvoted ? 'active' : ''}`} 
              aria-label="Downvote"
              onClick={handleDownvote}
            >
              <img src={DownVoteIcon} alt="Downvote" className="vote-icon" />
            </button>
          </div>
          <button className="action-button" onClick={handleCommentClick}>
            <img src={CommentIcon} alt="Comment" className="action-icon" />
            <span>{formatComments(comments)}</span>
          </button>
          <ReactButton onReact={(emoji) => console.log('Reacted with:', emoji)} />
          <button className="action-button">
            <img src={ShareIcon} alt="Share" className="action-icon" />
            <span>Share</span>
          </button>
        </div>
      </div>
      <LoginPromptModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        message="You need to be logged in to interact with posts and communities."
      />
    </article>
  );
};

export default PostCard;

