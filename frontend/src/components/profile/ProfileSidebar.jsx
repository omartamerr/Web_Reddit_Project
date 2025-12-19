import React, { useState, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useChat } from '../../contexts/ChatContext';
import { useNavigate } from 'react-router-dom';
import { uploadUserBanner } from '../../services/uploadAPI';
import { authAPI } from '../../services/api';
import ProfileSettingsModal from '../modals/ProfileSettingsModal';
import './ProfileSidebar.css';

const ProfileSidebar = ({ user, isOwnProfile, onBannerUpdate }) => {
  const { user: currentUser, updateUser, logout } = useAuth();
  const { openChat } = useChat();
  const navigate = useNavigate();
  const [isUploading, setIsUploading] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const fileInputRef = useRef(null);

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete your account? This action cannot be undone. All your posts, comments, communities, and data will be permanently deleted.'
    );
    
    if (!confirmed) return;

    try {
      setIsDeleting(true);
      await authAPI.deleteAccount();
      alert('Your account has been deleted successfully');
      logout();
      navigate('/');
    } catch (error) {
      console.error('Error deleting account:', error);
      alert(error.response?.data?.message || 'Failed to delete account');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatRedditAge = (date) => {
    if (!date) return 'Unknown';
    const now = new Date();
    const created = new Date(date);
    const diffTime = Math.abs(now - created);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 7) return `${diffDays} d`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} w`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} m`;
    return `${Math.floor(diffDays / 365)} y`;
  };

  const handleBannerClick = () => {
    if (isOwnProfile && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    try {
      setIsUploading(true);
      const result = await uploadUserBanner(file);
      
      // Update user banner in context
      if (updateUser && result) {
        const updatedUser = {
          ...currentUser,
          banner: {
            url: result.url,
            publicId: result.publicId
          }
        };
        updateUser(updatedUser);
      }

      // Call parent callback if provided
      if (onBannerUpdate) {
        onBannerUpdate(result);
      }
    } catch (error) {
      console.error('Error uploading banner:', error);
      alert('Failed to upload banner. Please try again.');
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const renderAvatar = () => {
    if (user?.avatar?.url) {
      return <img src={user.avatar.url} alt={user.username} className="sidebar-avatar-img" />;
    }
    return (
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="20" r="20" fill="#FFB8C0"/>
        <circle cx="20" cy="15" r="5" fill="#8B4513"/>
        <path d="M10 25 Q20 32 30 25" stroke="#8B4513" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      </svg>
    );
  };

  // Get banner URL from user or currentUser
      const bannerUrl = user?.banner?.url || currentUser?.banner?.url;
      const displayBio = user?.bio || currentUser?.bio;

  // Mock stats - in production, these would come from the API
  const stats = {
    followers: 0,
    karma: 1,
    contributions: 0,
    redditAge: formatRedditAge(user?.createdAt),
    activeIn: 1,
    goldEarned: 0,
  };

  return (
    <>
    <aside className="profile-sidebar">
      <div className="profile-sidebar-card">
        {/* Banner */}
        <div 
          className={`profile-banner ${isOwnProfile ? 'editable' : ''}`}
          onClick={handleBannerClick}
          style={bannerUrl ? {
            backgroundImage: `url(${bannerUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          } : {}}
        >
          {!bannerUrl && (
            <div className="profile-banner-placeholder"></div>
          )}
          {isOwnProfile && (
            <>
              <div className="banner-overlay">
                <div className="banner-edit-text">
                  {bannerUrl ? 'Change' : 'Add'} banner
                </div>
              </div>
              {isUploading && (
                <div className="banner-uploading">
                  <div className="uploading-spinner"></div>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </>
          )}
        </div>
        
        {/* Profile Info */}
        <div className="profile-sidebar-content">
          <div className="profile-sidebar-header">
            <div className="sidebar-username">u/{user?.username || 'username'}</div>
            {isOwnProfile ? (
              <div className="profile-header-actions">
                <button className="share-button">Share</button>
                <button 
                  className="delete-account-button"
                  onClick={handleDeleteAccount}
                  disabled={isDeleting}
                >
                  {isDeleting ? 'Deleting...' : 'Delete my account'}
                </button>
              </div>
            ) : (
              <div className="profile-actions">
                <button className="follow-button">Follow</button>
                <button 
                  className="chat-button"
                  onClick={() => openChat(user._id, user.username)}
                >
                  Start Chat
                </button>
              </div>
            )}
          </div>

          {/* Bio Section */}
          {displayBio && (
            <div className="profile-bio-section">
              <p className="profile-bio-text">{displayBio}</p>
            </div>
          )}

          {/* Stats */}
          <div className="profile-stats">
            <div className="stats-column">
              <div className="stat-item">
                <span className="stat-value">{stats.followers}</span>
                <span className="stat-label">followers</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{stats.karma}</span>
                <span className="stat-label">Karma</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{stats.redditAge}</span>
                <span className="stat-label">Reddit Age</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{stats.goldEarned}</span>
                <span className="stat-label">Gold earned</span>
              </div>
            </div>
            <div className="stats-column">
              <div className="stat-item">
                <span className="stat-value">{stats.contributions}</span>
                <span className="stat-label">Contributions</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{stats.activeIn}</span>
                <span className="stat-label">Active in &gt;</span>
              </div>
            </div>
          </div>

          {/* Achievements Section */}
          <div className="profile-sidebar-section">
            <div className="sidebar-section-title">ACHIEVEMENTS</div>
            <div className="achievements-preview">
              <div className="achievement-icon" style={{ backgroundColor: '#FFB000' }}></div>
              <div className="achievement-icon" style={{ backgroundColor: '#FF6B35' }}></div>
              <div className="achievement-icon" style={{ backgroundColor: '#4ECDC4' }}></div>
            </div>
            <div className="achievements-text">
              <span>Newcomer, Feed Finder, Joined Reddit, +5 more</span>
            </div>
            <div className="achievements-footer">
              <span>8 unlocked</span>
              <button className="view-all-button">View All</button>
            </div>
          </div>

          {/* Settings Section (only for own profile) */}
          {isOwnProfile && (
            <>
              <div className="sidebar-divider"></div>
              <div className="profile-sidebar-section">
                <div className="sidebar-section-title">SETTINGS</div>
                <div className="settings-list">
                  <div className="setting-item">
                    <div className="setting-icon">🐻</div>
                    <div className="setting-content">
                      <div className="setting-title">Profile</div>
                      <div className="setting-subtitle">Customize your profile</div>
                    </div>
                    <button className="update-button" onClick={() => setIsSettingsModalOpen(true)}>Update</button>
                  </div>
                  <div className="setting-item">
                    <div className="setting-icon">👁️</div>
                    <div className="setting-content">
                      <div className="setting-title">Curate your profile</div>
                      <div className="setting-subtitle">Manage what people see when they visit your profile</div>
                    </div>
                    <button className="update-button">Update</button>
                  </div>
                  <div className="setting-item">
                    <div className="setting-icon">👕</div>
                    <div className="setting-content">
                      <div className="setting-title">Avatar</div>
                      <div className="setting-subtitle">Style your avatar</div>
                    </div>
                    <button className="update-button">Update</button>
                  </div>
                  <div className="setting-item">
                    <div className="setting-icon">🛡️</div>
                    <div className="setting-content">
                      <div className="setting-title">Mod Tools</div>
                      <div className="setting-subtitle">Moderate your profile</div>
                    </div>
                    <button className="update-button">Update</button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Social Links Section */}
          <div className="sidebar-divider"></div>
          <div className="profile-sidebar-section">
            <div className="sidebar-section-title">SOCIAL LINKS</div>
            {isOwnProfile && (
              <button className="add-social-link-button">+ Add Social Link</button>
            )}
          </div>

          {/* Moderating Section (if applicable) */}
          {isOwnProfile && (
            <>
              <div className="sidebar-divider"></div>
              <div className="profile-sidebar-section">
                <div className="sidebar-section-title">MODERATING</div>
                {/* Add moderated communities here */}
              </div>
            </>
          )}
        </div>
      </div>
    </aside>
    {isOwnProfile && (
      <ProfileSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />
    )}
    </>
  );
};

export default ProfileSidebar;
