import React from 'react';
import './CommunityHighlights.css';

const CommunityHighlights = ({ posts }) => {
  if (!posts || posts.length === 0) return null;

  return (
    <div className="community-highlights">
      <h2 className="highlights-title">Community highlights</h2>
      <div className="highlights-grid">
        {posts.slice(0, 3).map((post, index) => (
          <a 
            key={post._id || index} 
            href={`/post/${post._id}`}
            className="highlight-card"
          >
            {post.image && (
              <div className="highlight-image">
                <img src={post.image} alt={post.title} />
              </div>
            )}
            <div className="highlight-content">
              <h3 className="highlight-title">{post.title}</h3>
              {post.flair && (
                <span className="highlight-flair">{post.flair}</span>
              )}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};

export default CommunityHighlights;

