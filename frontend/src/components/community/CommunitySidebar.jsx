import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import CommunitySettingsModal from '../modals/CommunitySettingsModal';
import './CommunitySidebar.css';

const CommunitySidebar = ({ community, onUpdate }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  
  const isCreator = user && community && community.creator && 
    (community.creator._id === user._id || community.creator.toString() === user._id);
  if (!community) {
    return (
      <aside className="community-sidebar">
        <div className="sidebar-card">Loading...</div>
      </aside>
    );
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  return (
    <>
    <aside className="community-sidebar">
      <div className="sidebar-card">
        <div className="community-info-header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <h2 className="community-info-title">{community.name}</h2>
            {isCreator && (
              <button 
                className="community-edit-button"
                onClick={() => setIsSettingsModalOpen(true)}
                aria-label="Edit community"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path 
                    d="M11.333 2.667a1.414 1.414 0 0 1 2 2L5.333 12.667 2 13.333l.667-3.333L9.333 2.667z" 
                    stroke="currentColor" 
                    strokeWidth="1.5" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                    fill="none"
                  />
                </svg>
              </button>
            )}
          </div>
          <p className="community-description">{community.description || 'No description available.'}</p>
        </div>

        <div className="community-meta">
          <div className="meta-item">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 0L3 5h3v6h4V5h3L8 0z" fill="currentColor"/>
            </svg>
            <span>Created {formatDate(community.createdAt)}</span>
          </div>
          <div className="meta-item">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" fill="none"/>
            </svg>
            <span>{community.restricted ? 'Restricted' : 'Public'}</span>
          </div>
        </div>

        <div className="sidebar-divider"></div>

        <div className="creator-section">
          <div className="section-label">CREATOR</div>
          {community.creator && (
            <div 
              className="creator-info clickable"
              onClick={() => {
                if (community.creator?.username) {
                  navigate(`/u/${community.creator.username}`);
                }
              }}
            >
              <div className="creator-avatar">
                {community.creator.avatar?.url ? (
                  <img 
                    src={community.creator.avatar.url} 
                    alt={community.creator.username || 'Creator'} 
                    className="creator-avatar-img"
                  />
                ) : (
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <circle cx="16" cy="16" r="16" fill="#FFB8C0"/>
                    <circle cx="16" cy="12" r="4" fill="#8B4513"/>
                    <path d="M8 20 Q16 26 24 20" stroke="#8B4513" strokeWidth="2" fill="none" strokeLinecap="round"/>
                  </svg>
                )}
              </div>
              <div className="creator-details">
                <div className="creator-username">u/{community.creator.username || 'Unknown'}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
    {isCreator && (
      <CommunitySettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        community={community}
        onUpdate={onUpdate}
      />
    )}
    </>
  );
};

export default CommunitySidebar;

