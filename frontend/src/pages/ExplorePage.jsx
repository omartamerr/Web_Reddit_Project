import React, { useState, useEffect } from 'react';
import MainLayout from '../components/layout/MainLayout';
import CommunityCard from '../components/community/CommunityCard';
import { communitiesAPI } from '../services/api';
import './ExplorePage.css';

const ExplorePage = () => {
  const [recommended, setRecommended] = useState([]);
  const [mostPopular, setMostPopular] = useState([]);
  const [hiddenGems, setHiddenGems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMoreRecommended, setShowMoreRecommended] = useState(false);
  const [showMorePopular, setShowMorePopular] = useState(false);
  const [showMoreGems, setShowMoreGems] = useState(false);

  useEffect(() => {
    fetchCommunities();
  }, []);

  const fetchCommunities = async () => {
    try {
      setLoading(true);

      // Fetch recommended communities (with recent posts)
      const recommendedResponse = await communitiesAPI.getAll({ sort: 'recommended', limit: 12 });
      setRecommended(recommendedResponse.data || []);

      // Fetch most popular communities (most members)
      const popularResponse = await communitiesAPI.getAll({ sort: 'popular', limit: 12 });
      setMostPopular(popularResponse.data || []);

      // Fetch hidden gems (least members)
      const gemsResponse = await communitiesAPI.getAll({ sort: 'hidden-gems', limit: 12 });
      setHiddenGems(gemsResponse.data || []);

    } catch (error) {
      console.error('Error fetching communities:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinUpdate = () => {
    // Refresh communities when a user joins/leaves
    fetchCommunities();
  };

  const renderSection = (title, communities, showMore, setShowMore) => {
    if (loading) {
      return (
        <div className="explore-section">
          <h2 className="explore-section-title">{title}</h2>
          <div className="explore-loading">Loading communities...</div>
        </div>
      );
    }

    if (communities.length === 0) {
      return null;
    }

    const displayedCommunities = showMore ? communities.slice(0, 12) : communities.slice(0, 6);
    const hasMore = communities.length > 6;

    return (
      <div className="explore-section">
        <h2 className="explore-section-title">{title}</h2>
        <div className="explore-communities-grid">
          {displayedCommunities.map((community) => (
            <CommunityCard
              key={community._id || community.name}
              community={community}
              onJoinUpdate={handleJoinUpdate}
              showMembers={true}
            />
          ))}
        </div>
        {hasMore && (
          <button
            className="explore-show-more-button"
            onClick={() => setShowMore(!showMore)}
          >
            {showMore ? 'Show less' : 'Show more'}
          </button>
        )}
      </div>
    );
  };

  return (
    <MainLayout>
      <div className="explore-page">
        <div className="explore-header">
          <h1 className="explore-title">Explore Communities</h1>
        </div>

        <div className="explore-content">
          {renderSection('Recommended for you', recommended, showMoreRecommended, setShowMoreRecommended)}
          {renderSection('Most Popular', mostPopular, showMorePopular, setShowMorePopular)}
          {renderSection('Hidden Gems', hiddenGems, showMoreGems, setShowMoreGems)}
        </div>
      </div>
    </MainLayout>
  );
};

export default ExplorePage;

