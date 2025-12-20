import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { commentsAPI } from '../../services/api';
import CommentInput from './CommentInput';
import LoginPromptModal from '../modals/LoginPromptModal';
import UpVoteIcon from '../../assets/images/icons/Up-Vote.png';
import DownVoteIcon from '../../assets/images/icons/Down-Vote.png';
import ReplyIcon from '../../assets/images/icons/Comment.svg';
import ShareIcon from '../../assets/images/icons/Share.png';
import DeleteIcon from '../../assets/images/icons/three-dots.svg';
import './Comment.css';

const Comment = ({ comment, postId, onCommentAdded, depth = 0 }) => {
  const { user } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [upvoted, setUpvoted] = useState(comment?.userUpvoted || false);
  const [downvoted, setDownvoted] = useState(comment?.userDownvoted || false);
  const [localUpvotes, setLocalUpvotes] = useState(comment?.upvotes || 0);
  const [localDownvotes, setLocalDownvotes] = useState(comment?.downvotes || 0);

  const formatTimeAgo = (dateString) => {
    if (!dateString) return 'now';
    const date = new Date(dateString);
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

  const handleReplyAdded = () => {
    setShowReplyInput(false);
    if (onCommentAdded) {
      onCommentAdded();
    }
  };

  // Update vote state when comment prop changes
  React.useEffect(() => {
    if (comment) {
      setUpvoted(comment.userUpvoted === true);
      setDownvoted(comment.userDownvoted === true);
      setLocalUpvotes(comment.upvotes || 0);
      setLocalDownvotes(comment.downvotes || 0);
    }
  }, [comment?._id, comment?.userUpvoted, comment?.userDownvoted, comment?.upvotes, comment?.downvotes]);

  const handleUpvote = async (e) => {
    e.stopPropagation();
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    if (!comment._id) return;

    try {
      const response = await commentsAPI.upvote(comment._id);
      setLocalUpvotes(response.data.upvotes);
      setLocalDownvotes(response.data.downvotes);
      setUpvoted(response.data.userUpvoted === true);
      setDownvoted(response.data.userDownvoted === true);
      // Don't call onCommentAdded for voting - only for adding/deleting comments
    } catch (error) {
      console.error('Error upvoting comment:', error);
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
    if (!comment._id) return;

    try {
      const response = await commentsAPI.downvote(comment._id);
      setLocalUpvotes(response.data.upvotes);
      setLocalDownvotes(response.data.downvotes);
      setDownvoted(response.data.userDownvoted === true);
      setUpvoted(response.data.userUpvoted === true);
      // Don't call onCommentAdded for voting - only for adding/deleting comments
    } catch (error) {
      console.error('Error downvoting comment:', error);
      if (error.response?.status === 401) {
        setShowLoginModal(true);
      }
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this comment?')) {
      return;
    }

    try {
      setDeleting(true);
      await commentsAPI.delete(comment._id);
      if (onCommentAdded) {
        onCommentAdded();
      }
    } catch (err) {
      console.error('Error deleting comment:', err);
    } finally {
      setDeleting(false);
    }
  };

  const formatVotes = (votes) => {
    const netVotes = localUpvotes - localDownvotes;
    if (netVotes >= 1000) {
      return (netVotes / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    return netVotes.toString();
  };

  const isAuthor = user && comment.author && (
    (typeof comment.author === 'object' && comment.author._id?.toString() === user._id?.toString()) ||
    (typeof comment.author === 'string' && comment.author === user._id?.toString())
  );

  const authorUsername = typeof comment.author === 'object' 
    ? comment.author?.username || 'Unknown'
    : 'Unknown';
  
  const authorAvatar = typeof comment.author === 'object' 
    ? comment.author?.avatar?.url || null
    : null;
  
  const authorId = typeof comment.author === 'object' 
    ? (comment.author?._id || comment.author?._id?.toString() || null)
    : null;

  const timeAgo = formatTimeAgo(comment.createdAt);

  return (
    <div className={`comment ${depth > 0 ? 'comment-reply' : ''}`} style={{ marginLeft: `${depth * 24}px` }}>
      {depth > 0 && <div className="comment-thread-line"></div>}
      <div className="comment-content">
        <div className="comment-header">
          <div className="comment-author-info">
            <div className="comment-avatar">
              {authorAvatar ? (
                <img 
                  src={authorAvatar} 
                  alt={authorUsername} 
                  className="comment-avatar-img"
                />
              ) : (
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                  <circle cx="16" cy="16" r="16" fill="#FFB8C0"/>
                  <circle cx="16" cy="12" r="4" fill="#8B4513"/>
                  <path d="M8 20 Q16 26 24 20" stroke="#8B4513" strokeWidth="2" fill="none" strokeLinecap="round"/>
                </svg>
              )}
            </div>
            {authorUsername && authorUsername !== 'Unknown' ? (
              <Link 
                to={`/u/${authorUsername}`} 
                className="comment-author"
                onClick={(e) => e.stopPropagation()}
              >
                u/{authorUsername}
              </Link>
            ) : (
              <span className="comment-author">u/{authorUsername}</span>
            )}
            <span className="comment-time">{timeAgo}</span>
          </div>
        </div>
        <div className="comment-text">{comment.content}</div>
        {comment.image?.url && (
          <div className="comment-image">
            <img src={comment.image.url} alt="Comment attachment" />
          </div>
        )}
        <div className="comment-actions">
          <div className="vote-container comment-vote-container">
            <button 
              className={`vote-button upvote comment-vote-button ${upvoted ? 'active' : ''}`} 
              aria-label="Upvote"
              onClick={handleUpvote}
            >
              <img src={UpVoteIcon} alt="Upvote" className="vote-icon comment-vote-icon" />
            </button>
            <span className="vote-count comment-vote-count">{formatVotes()}</span>
            <button 
              className={`vote-button downvote comment-vote-button ${downvoted ? 'active' : ''}`} 
              aria-label="Downvote"
              onClick={handleDownvote}
            >
              <img src={DownVoteIcon} alt="Downvote" className="vote-icon comment-vote-icon" />
            </button>
          </div>
          <button 
            className="action-button comment-action-button"
            onClick={() => setShowReplyInput(!showReplyInput)}
          >
            <img src={ReplyIcon} alt="Reply" className="action-icon comment-action-icon" />
            <span>Reply</span>
          </button>
          <button className="action-button comment-action-button react-button circular">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 0L6 4H2l3 2-1 4 4-3 4 3-1-4 3-2H10L8 0z" />
            </svg>
          </button>
          <button className="action-button comment-action-button">
            <img src={ShareIcon} alt="Share" className="action-icon comment-action-icon" />
            <span>Share</span>
          </button>
          {isAuthor && (
            <button 
              className="action-button comment-action-button delete-button"
              onClick={handleDelete}
              disabled={deleting}
            >
              <img src={DeleteIcon} alt="Delete" className="action-icon comment-action-icon" />
              <span>Delete</span>
            </button>
          )}
        </div>
        {showReplyInput && user && (
          <div className="comment-reply-form-wrapper">
            <CommentInput 
              postId={postId} 
              parentCommentId={comment._id}
              onCommentAdded={handleReplyAdded} 
              onCancel={() => setShowReplyInput(false)}
            />
          </div>
        )}
      </div>
      {comment.replies && comment.replies.length > 0 && (
        <div className="comment-replies">
          {comment.replies.map((reply) => (
            <Comment
              key={reply._id}
              comment={reply}
              postId={postId}
              onCommentAdded={onCommentAdded}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
      <LoginPromptModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        message="You need to be logged in to vote on comments."
      />
    </div>
  );
};

export default Comment;

