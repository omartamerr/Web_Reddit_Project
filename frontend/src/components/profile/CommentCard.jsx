import React from 'react';
import { Link } from 'react-router-dom';
import './CommentCard.css';

const CommentCard = ({ comment }) => {
  const formatTimeAgo = (timeAgo) => {
    if (!timeAgo) return 'now';
    return timeAgo;
  };

  return (
    <div className="comment-card">
      <div className="comment-header">
        <span className="comment-subreddit">r/{comment.subreddit || 'Unknown'}</span>
        <span className="comment-time">{formatTimeAgo(comment.timeAgo)}</span>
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

