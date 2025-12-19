import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { communitiesAPI } from '../../services/api';
import './RightSidebar.css';

const RightSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isPopularPage = location.pathname === '/popular';
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecommendedCommunities();
  }, []);

  const fetchRecommendedCommunities = async () => {
    try {
      setLoading(true);
      const response = await communitiesAPI.getAll();
      
      // Filter out communities the user is already a member of (if logged in)
      let availableCommunities = response.data || [];
      
      if (user && user._id) {
        const userId = user._id.toString();
        availableCommunities = availableCommunities.filter(community => {
          if (!community.members || community.members.length === 0) return true;
          
          // Check if user is already a member
          const isMember = community.members.some(member => {
            if (typeof member === 'object' && member._id) {
              return member._id.toString() === userId;
            }
            return member.toString() === userId;
          });
          
          return !isMember; // Only include communities user is NOT a member of
        });
      }
      
      // Sort by member count (descending) and take top 5-6 for recommendations
      const sorted = availableCommunities
        .sort((a, b) => (b.members?.length || 0) - (a.members?.length || 0))
        .slice(0, 6)
        .map(community => ({
          name: community.name,
          members: formatMembers(community.members?.length || 0),
          icon: community.icon?.url || null,
        }));
      
      setCommunities(sorted);
    } catch (err) {
      console.error('Error fetching recommended communities:', err);
      // Fallback to dummy data if API fails
      setCommunities([
        { name: 'NoStupidQuestions', members: '6.7M', icon: null },
        { name: 'Minecraft', members: '8.5M', icon: null },
        { name: 'Fitness', members: '12.4M', icon: null },
        { name: 'DnD', members: '4.2M', icon: null },
        { name: 'videos', members: '26.8M', icon: null },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const formatMembers = (count) => {
    if (count >= 1000000) {
      return (count / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    }
    if (count >= 1000) {
      return (count / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    return count.toString();
  };

  const handleCommunityClick = (e, communityName) => {
    e.preventDefault();
    navigate(`/r/${communityName}`);
  };

  const handleShowMore = (e) => {
    e.preventDefault();
    navigate('/explore');
  };

  return (
    <aside className="right-sidebar">
      <div className="sidebar-card">
        <div className="card-header">
          <h2 className="card-title">RECOMMENDED COMMUNITIES</h2>
        </div>
        <div className="communities-list">
          {loading && <div style={{ padding: '12px', textAlign: 'center', fontSize: '12px' }}>Loading...</div>}
          {!loading && communities.length === 0 && (
            <div style={{ padding: '12px', textAlign: 'center', fontSize: '12px', color: 'var(--reddit-text-secondary)' }}>
              No communities found
            </div>
          )}
          {!loading && communities.map((community, index) => (
            <a 
              key={index} 
              href={`/r/${community.name}`} 
              className="community-item"
              onClick={(e) => handleCommunityClick(e, community.name)}
            >
              <div className="community-icon">
                {community.icon ? (
                  <img src={community.icon} alt={community.name} />
                ) : (
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <circle cx="16" cy="16" r="16" fill="#FF4500" />
                    <circle cx="16" cy="12" r="3" fill="white" />
                    <path
                      d="M10 20 Q16 24 22 20"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </svg>
                )}
              </div>
              <div className="community-info">
                <div className="community-name">r/{community.name}</div>
                <div className="community-members">{community.members} members</div>
              </div>
            </a>
          ))}
        </div>
        <a 
          href="/explore" 
          className="see-more-link"
          onClick={handleShowMore}
        >
          Show more
        </a>
      </div>
    </aside>
  );
};

export default RightSidebar;

