import React from 'react';
import { Link } from 'react-router-dom';
import './CommentCard.css';

const CommentCard = ({ comment }) => {
  const formatTimeAgo = (timeAgo) => {
    if (!timeAgo) return 'now';
    return timeAgo;
  };

  const authorUsername = comment.author || 'Unknown';
  const authorAvatar = comment.authorAvatar || null;

  return (
    <div className="comment-card">
      <div className="comment-card-header">
        <div className="comment-card-author-info">
          <div className="comment-card-avatar">
            {authorAvatar ? (
              <img 
                src={authorAvatar} 
                alt={authorUsername} 
                className="comment-card-avatar-img"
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
              className="comment-card-author"
            >
              u/{authorUsername}
            </Link>
          ) : (
            <span className="comment-card-author">u/{authorUsername}</span>
          )}
        </div>
        <div className="comment-card-meta">
          <span className="comment-subreddit">r/{comment.subreddit || 'Unknown'}</span>
          <span className="comment-time">{formatTimeAgo(comment.timeAgo)}</span>
        </div>
      </div>
      {comment.postTitle && (
        <Link to={`/post/${comment.postId}`} className="comment-post-link">
          {comment.postTitle}
        </Link>
      )}
      <div className="comment-content" dangerouslySetInnerHTML={{ __html: comment.content }} />
    </div>
  );
};

export default CommentCard;

