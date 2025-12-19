import React from 'react';
import Comment from './Comment';
import './CommentList.css';

const CommentList = ({ comments, postId, onCommentAdded }) => {
  if (!comments || comments.length === 0) {
    return (
      <div className="comment-list-empty">
        <p>No comments yet. Be the first to comment!</p>
      </div>
    );
  }

  return (
    <div className="comment-list">
      {comments.map((comment) => (
        <Comment
          key={comment._id}
          comment={comment}
          postId={postId}
          onCommentAdded={onCommentAdded}
          depth={0}
        />
      ))}
    </div>
  );
};

export default CommentList;

