import React from 'react';
import { useNavigate } from 'react-router-dom';
import './TrendingCard.css';

const TrendingCard = ({ post }) => {
  const navigate = useNavigate();
  const {
    _id,
    title = 'Brown university shooting',
    subreddit = 'r/boston',
    description = '2 dead, 8 critically injured',
    backgroundImage = null,
    icon = null,
    source = 'r/news',
    additionalSources = 'and more',
  } = post || {};

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (_id) {
      navigate(`/post/${_id}`);
    }
  };

  const cardStyle = backgroundImage 
    ? { 
        backgroundImage: `url("${backgroundImage}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }
    : { backgroundColor: 'var(--reddit-white)' };

  return (
    <div 
      className="trending-card" 
      style={cardStyle}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleClick(e);
        }
      }}
    >
      <div className="trending-overlay"></div>
      <div className="trending-content">
        <div className="trending-source">
          {icon && <span className="trending-icon">{icon}</span>}
          <span className="trending-subreddit">{source}</span>
          {additionalSources && <span className="trending-more">{additionalSources}</span>}
        </div>
        <div className="trending-title">{title}</div>
        {description && <div className="trending-description">{description}</div>}
      </div>
    </div>
  );
};

export default TrendingCard;

