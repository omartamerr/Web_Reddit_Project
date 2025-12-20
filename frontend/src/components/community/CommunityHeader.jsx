import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { uploadCommunityBanner, uploadCommunityIcon } from '../../services/uploadAPI';
import { communitiesAPI } from '../../services/api';
import './CommunityHeader.css';

const CommunityHeader = ({ 
  community, 
  isJoined, 
  isRestricted, 
  canPost, 
  hasRequested,
  isCreator: isCreatorProp,
  onJoin, 
  onRequestToPost,
  onUpdate
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadingIcon, setUploadingIcon] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const menuRef = useRef(null);
  const bannerInputRef = useRef(null);
  const iconInputRef = useRef(null);
  
  // Use prop if provided, otherwise calculate from community data
  const isCreator = isCreatorProp !== undefined 
    ? isCreatorProp 
    : (user && community && community.creator && 
       (community.creator._id === user._id || community.creator.toString() === user._id));

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };

    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showMenu]);

  const handleDeleteCommunity = async () => {
    if (!community || !isCreator) return;
    
    const confirmed = window.confirm(
      `Are you sure you want to delete r/${community.name}? This action cannot be undone. All posts, comments, and data will be permanently deleted.`
    );
    
    if (!confirmed) return;

    try {
      setIsDeleting(true);
      await communitiesAPI.delete(community.name);
      alert('Community deleted successfully');
      navigate('/');
    } catch (error) {
      console.error('Error deleting community:', error);
      alert(error.response?.data?.message || 'Failed to delete community');
    } finally {
      setIsDeleting(false);
      setShowMenu(false);
    }
  };

  const handleJoinClick = () => {
    if (isCreator) {
      alert("Can't unjoin a community you created but you can always delete it");
      return;
    }
    if (onJoin) {
      onJoin();
    }
  };

  if (!community) {
    return <div className="community-header-loading">Loading...</div>;
  }

  // Get Cloudinary URLs directly (no need for URL construction)
  const bannerUrl = community.banner?.url || null;
  const iconUrl = community.icon?.url || null;

  const handleBannerClick = () => {
    if (isCreator && bannerInputRef.current) {
      bannerInputRef.current.click();
    }
  };

  const handleIconClick = () => {
    if (isCreator && iconInputRef.current) {
      iconInputRef.current.click();
    }
  };

  const handleBannerChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    try {
      setUploadingBanner(true);
      const result = await uploadCommunityBanner(file);
      
      // Update community banner
      const response = await communitiesAPI.update(community.name, { banner: result });
      if (onUpdate) {
        onUpdate(response.data);
      }
    } catch (error) {
      console.error('Error uploading banner:', error);
      alert('Failed to upload banner. Please try again.');
    } finally {
      setUploadingBanner(false);
      if (bannerInputRef.current) {
        bannerInputRef.current.value = '';
      }
    }
  };

  const handleIconChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    try {
      setUploadingIcon(true);
      const result = await uploadCommunityIcon(file);
      
      // Update community icon
      const response = await communitiesAPI.update(community.name, { icon: result });
      if (onUpdate) {
        onUpdate(response.data);
      }
    } catch (error) {
      console.error('Error uploading icon:', error);
      alert('Failed to upload icon. Please try again.');
    } finally {
      setUploadingIcon(false);
      if (iconInputRef.current) {
        iconInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="community-header">
      <div 
        className={`community-banner ${isCreator ? 'editable' : ''}`}
        onClick={handleBannerClick}
        style={bannerUrl ? { 
          backgroundImage: `url(${bannerUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        } : {}}
      >
        {!bannerUrl && (
          <div className="banner-placeholder">
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
              <rect width="64" height="64" fill="#FF4500" opacity="0.1"/>
              <path d="M32 20L40 32H24L32 20Z" fill="#FF4500" opacity="0.3"/>
            </svg>
          </div>
        )}
        {isCreator && (
          <>
            <div className="banner-edit-overlay">
              <div className="banner-edit-text">
                {uploadingBanner ? 'Uploading...' : (bannerUrl ? 'Change banner' : 'Add banner')}
              </div>
            </div>
            <input
              ref={bannerInputRef}
              type="file"
              accept="image/*"
              onChange={handleBannerChange}
              style={{ display: 'none' }}
            />
          </>
        )}
      </div>

      <div className="community-header-content">
        <div className="community-info-section">
          <div 
            className={`community-icon-large ${isCreator ? 'editable' : ''}`}
            onClick={handleIconClick}
          >
            {iconUrl ? (
              <img 
                src={iconUrl} 
                alt={community.name}
                onError={(e) => {
                  // Silently fail and show placeholder
                  e.target.style.display = 'none';
                }}
              />
            ) : (
              <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="32" fill="#FF4500" />
                <circle cx="32" cy="24" r="5" fill="white" />
                <path 
                  d="M18 40 Q32 46 46 40" 
                  stroke="white" 
                  strokeWidth="2.5" 
                  fill="none" 
                  strokeLinecap="round"
                />
              </svg>
            )}
            {isCreator && (
              <>
                <div className="icon-edit-overlay">
                  <div className="icon-edit-text">
                    {uploadingIcon ? 'Uploading...' : (iconUrl ? 'Change' : 'Add')}
                  </div>
                </div>
                <input
                  ref={iconInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleIconChange}
                  style={{ display: 'none' }}
                />
              </>
            )}
          </div>
          <div className="community-title-section">
            <h1 className="community-name">r/{community.name}</h1>
          </div>
        </div>

        <div className="community-actions">
          {isRestricted && !canPost ? (
            <>
              {hasRequested ? (
                <button className="community-button requested-button" disabled>
                  Request Sent
                </button>
              ) : (
                <button 
                  className="community-button request-button"
                  onClick={onRequestToPost}
                >
                  Request to Post
                </button>
              )}
              {!isCreator && (
                <button 
                  className={`community-button join-button ${isJoined ? 'joined' : ''}`}
                  onClick={handleJoinClick}
                >
                  {isJoined ? 'Joined' : 'Join'}
                </button>
              )}
            </>
          ) : (
            <>
              {user && (
                <button 
                  className="community-button create-button"
                  onClick={() => {
                    window.location.href = `/r/${community.name}/create-post`;
                  }}
                >
                  Create Post
                </button>
              )}
              {!isCreator && (
                <button 
                  className={`community-button join-button ${isJoined ? 'joined' : ''}`}
                  onClick={handleJoinClick}
                >
                  {isJoined ? 'Joined' : 'Join'}
                </button>
              )}
            </>
          )}
          <div className="community-menu-wrapper" ref={menuRef}>
            <button 
              className="community-button menu-button" 
              aria-label="More options"
              onClick={() => setShowMenu(!showMenu)}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="5" r="1.5" fill="currentColor"/>
                <circle cx="10" cy="10" r="1.5" fill="currentColor"/>
                <circle cx="10" cy="15" r="1.5" fill="currentColor"/>
              </svg>
            </button>
            {showMenu && isCreator && (
              <div className="community-menu-dropdown">
                <button
                  className="community-menu-item delete"
                  onClick={handleDeleteCommunity}
                  disabled={isDeleting}
                >
                  {isDeleting ? 'Deleting...' : 'Delete this community'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommunityHeader;

