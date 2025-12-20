import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { postsAPI, aiAPI } from '../../services/api';
import UpVoteIcon from '../../assets/images/icons/Up-Vote.png';
import DownVoteIcon from '../../assets/images/icons/Down-Vote.png';
import CommentIcon from '../../assets/images/icons/Comment.svg';
import ShareIcon from '../../assets/images/icons/Share.png';
import ThreeDotsIcon from '../../assets/images/icons/three-dots.svg';
import GeminiLogo from '../../assets/images/logos/Gemini-Logo.svg';
import ReactButton from '../common/ReactButton';
import SummaryModal from '../modals/SummaryModal';
import LoginPromptModal from '../modals/LoginPromptModal';
import './PostDetail.css';

const PostDetail = ({ post, onUpdate }) => {
  const { user } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const navigate = useNavigate();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [upvoted, setUpvoted] = useState(post?.userUpvoted || false);
  const [downvoted, setDownvoted] = useState(post?.userDownvoted || false);
  const [localUpvotes, setLocalUpvotes] = useState(post?.upvotes || 0);
  const [localDownvotes, setLocalDownvotes] = useState(post?.downvotes || 0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState(null);

  const {
    _id,
    subreddit = 'AskReddit',
    timeAgo = '9 hours ago',
    title = 'Post Title',
    content = '',
    upvotes = 0,
    downvotes = 0,
    comments = 0,
    commentsCount = 0,
    author = 'username',
    authorId = null,
    authorAvatar = null,
    image: imageProp = null,
    subredditIcon: subredditIconProp = null,
  } = post || {};

  // Check if current user is the post author
  const isAuthor = user && _id && (
    (authorId && authorId.toString() === user._id.toString()) ||
    (post?.authorId && post.authorId.toString() === user._id.toString()) ||
    (post?.author?._id && post.author._id.toString() === user._id.toString()) ||
    (typeof post?.author === 'object' && post?.author?._id?.toString() === user._id.toString())
  );

  // Ensure image is always a string URL
  const image = typeof imageProp === 'string' ? imageProp : (imageProp?.url || null);
  
  // Ensure subredditIcon is always a string URL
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

  // Use local state if available, otherwise use props
  // Handle case where upvotes/downvotes might be 0 (falsy)
  const currentUpvotes = localUpvotes !== undefined && localUpvotes !== null ? localUpvotes : (upvotes !== undefined ? upvotes : 0);
  const currentDownvotes = localDownvotes !== undefined && localDownvotes !== null ? localDownvotes : (downvotes !== undefined ? downvotes : 0);

  // Calculate net votes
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
    // Handle array (comments array), number, or commentsCount
    let commentCount = 0;
    if (Array.isArray(count)) {
      commentCount = count.length;
    } else if (typeof count === 'number') {
      commentCount = count;
    }
    
    if (commentCount >= 1000) {
      return (commentCount / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    return commentCount.toString();
  };

  const handleUpvote = async (e) => {
    e.stopPropagation();
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    if (!_id) return;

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
    if (!_id) return;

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

  const handleButtonClick = (e) => {
    e.stopPropagation();
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      setIsDeleting(true);
      await postsAPI.delete(_id);
      // Navigate back to home or community page
      if (subreddit) {
        navigate(`/r/${subreddit}`);
      } else {
        navigate('/');
      }
    } catch (error) {
      console.error('Error deleting post:', error);
      alert(error.response?.data?.message || 'Failed to delete post');
      setIsDeleting(false);
    }
  };

  const handleSummarize = async () => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    if (!title || !content) {
      setSummaryError('Post title and content are required for summarization');
      setIsSummaryModalOpen(true);
      return;
    }

    setIsSummaryModalOpen(true);
    setSummaryLoading(true);
    setSummaryError(null);
    setSummary(null);

    try {
      const response = await aiAPI.summarize(title, content);
      setSummary(response.data.summary);
    } catch (error) {
      console.error('Error summarizing post:', error);
      if (error.response?.status === 401) {
        setIsSummaryModalOpen(false);
        setShowLoginModal(true);
      } else {
        setSummaryError(
          error.response?.data?.message || 
          'Failed to generate summary. Please try again later.'
        );
      }
    } finally {
      setSummaryLoading(false);
    }
  };

  return (
    <>
      <article className="post-detail">
        <div className="post-detail-content">
          <div className="post-detail-header">
            <div className="subreddit-info">
              {authorAvatar ? (
                <img src={authorAvatar} alt={author} className="subreddit-icon author-avatar" />
              ) : (
                <div className="subreddit-icon default-icon author-avatar">
                  <span>{author?.[0]?.toUpperCase() || 'U'}</span>
                </div>
              )}
              <Link to={`/u/${author}`} className="subreddit-link" onClick={handleButtonClick}>
                u/{author}
              </Link>
              <span className="post-meta">•</span>
              <span className="post-meta">{timeAgo}</span>
            </div>
            {isAuthor && (
              <button 
                className="post-delete-button"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            )}
          </div>
        <h1 className="post-detail-title">{title}</h1>
        {content && (
          <div className="post-detail-text">{content}</div>
        )}
        {image && (
          <div className="post-detail-image-container">
            <div className="post-detail-image-wrapper" style={{ '--image-bg': `url(${image})` }}>
              <img 
                src={image} 
                alt={title} 
                className={`post-detail-image ${imageLoaded ? 'loaded' : ''}`}
                onLoad={() => setImageLoaded(true)}
                onError={(e) => {
                  console.error('Failed to load image:', image);
                  e.target.style.opacity = '0.5';
                }}
              />
            </div>
          </div>
        )}
        <div className="post-detail-actions" onClick={handleButtonClick}>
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
          <button 
            className="action-button"
            onClick={(e) => {
              e.stopPropagation();
              // This will be handled by parent component
              if (window.postDetailCommentClick) {
                window.postDetailCommentClick();
              }
            }}
          >
            <img src={CommentIcon} alt="Comment" className="action-icon" />
            <span>{formatComments(commentsCount || comments)}</span>
          </button>
          <ReactButton onReact={(emoji) => console.log('Reacted with:', emoji)} />
          <button className="action-button">
            <img src={ShareIcon} alt="Share" className="action-icon" />
            <span>Share</span>
          </button>
        </div>
        <button 
          className="post-summarize-button"
          onClick={handleSummarize}
          aria-label="Summarize post with AI"
          title="Summarize post"
        >
          <img src={GeminiLogo} alt="Gemini AI" className="summarize-button-icon" />
        </button>
      </div>
    </article>
    <LoginPromptModal
      isOpen={showLoginModal}
      onClose={() => setShowLoginModal(false)}
      message="You need to be logged in to interact with posts."
    />
    <SummaryModal
      isOpen={isSummaryModalOpen}
      onClose={() => {
        setIsSummaryModalOpen(false);
        setSummary(null);
        setSummaryError(null);
      }}
      summary={summary}
      loading={summaryLoading}
      error={summaryError}
    />
  </>
  );
};

export default PostDetail;

