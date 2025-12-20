import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { communitiesAPI } from '../../services/api';
import LoginPromptModal from '../modals/LoginPromptModal';
import './CommunityCard.css';

const CommunityCard = ({ community, onJoinUpdate, showMembers = false }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isJoined, setIsJoined] = React.useState(false);
  const [isJoining, setIsJoining] = React.useState(false);
  const [showLoginModal, setShowLoginModal] = React.useState(false);
  const [isCreator, setIsCreator] = React.useState(false);

  React.useEffect(() => {
    if (user && community) {
      // Check if user is creator
      if (community.creator) {
        const creatorId = typeof community.creator === 'object' 
          ? community.creator._id?.toString() 
          : community.creator.toString();
        setIsCreator(creatorId === user._id.toString());
      } else {
        setIsCreator(false);
      }
      
      // Check if user is joined
      if (community.members && Array.isArray(community.members)) {
        const userId = user._id.toString();
        const isMember = community.members.some(member => {
          if (typeof member === 'object' && member._id) {
            return member._id.toString() === userId;
          }
          return member.toString() === userId;
        });
        setIsJoined(isMember);
      } else {
        setIsJoined(false);
      }
    } else {
      setIsJoined(false);
      setIsCreator(false);
    }
  }, [user, community]);

  const handleCardClick = (e) => {
    // Don't navigate if clicking the join button
    if (e.target.closest('.community-card-join-button')) {
      return;
    }
    navigate(`/r/${community.name}`);
  };

  const handleJoin = async (e) => {
    e.stopPropagation();
    if (!user) {
      setShowLoginModal(true);
      return;
    }

    // Check if user is creator
    if (isCreator) {
      alert("Can't unjoin a community you created but you can always delete it");
      return;
    }

    try {
      setIsJoining(true);
      const response = await communitiesAPI.join(community.name);
      setIsJoined(response.data.joined);
      if (onJoinUpdate) {
        onJoinUpdate();
      }
    } catch (error) {
      console.error('Error joining/leaving community:', error);
      alert(error.response?.data?.message || 'Failed to join/leave community');
    } finally {
      setIsJoining(false);
    }
  };

  const formatMembers = (count) => {
    if (showMembers) {
      if (count === 1) {
        return '1 member';
      }
      return `${count} members`;
    } else {
      if (count >= 1000000) {
        return `${(count / 1000000).toFixed(1)}M weekly visitors`;
      } else if (count >= 1000) {
        return `${(count / 1000).toFixed(1)}K weekly visitors`;
      }
      return `${count} weekly visitors`;
    }
  };

  const memberCount = community.members?.length || 0;

  return (
    <div className="community-card" onClick={handleCardClick}>
      <div className="community-card-icon">
        {community.icon?.url ? (
          <img src={community.icon.url} alt={community.name} />
        ) : (
          <div className="community-card-default-icon">
            <svg width="40" height="40" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="10" fill="#FF4500" />
              <circle cx="10" cy="7" r="2" fill="white" />
              <path d="M6 13 Q10 16 14 13" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            </svg>
          </div>
        )}
      </div>
      <div className="community-card-content">
        <div className="community-card-header">
          <h3 className="community-card-name">r/{community.name}</h3>
          {!isCreator && (
            <button
              className={`community-card-join-button ${isJoined ? 'joined' : ''}`}
              onClick={handleJoin}
              disabled={isJoining}
            >
              {isJoining ? '...' : (isJoined ? 'Joined' : 'Join')}
            </button>
          )}
        </div>
        <p className="community-card-visitors">{formatMembers(memberCount)}</p>
        <p className="community-card-description">{community.description || 'No description available'}</p>
      </div>
      <LoginPromptModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        message="You need to be logged in to join communities."
      />
    </div>
  );
};

export default CommunityCard;

