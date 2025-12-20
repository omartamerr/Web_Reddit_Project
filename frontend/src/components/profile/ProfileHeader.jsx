import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { uploadAvatar } from '../../services/uploadAPI';
import './ProfileHeader.css';

const ProfileHeader = ({ user, isOwnProfile, onAvatarUpdate }) => {
  const { user: currentUser, updateUser } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const fileInputRef = useRef(null);

  // Update local avatar URL when user or currentUser changes
  useEffect(() => {
    const url = user?.avatar?.url || currentUser?.avatar?.url;
    setAvatarUrl(url);
  }, [user?.avatar?.url, currentUser?.avatar?.url]);

  const handleAvatarClick = () => {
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
      const result = await uploadAvatar(file);
      
      if (!result || !result.url) {
        throw new Error('Invalid response from server');
      }

      // Update local state immediately for instant feedback
      // Add cache-busting parameter only on upload to ensure fresh image load
      const avatarUrlWithCache = `${result.url}?t=${Date.now()}`;
      setAvatarUrl(avatarUrlWithCache);
      
      // After a short delay, update to clean URL (without cache-busting) for future renders
      setTimeout(() => {
        setAvatarUrl(result.url);
      }, 100);
      
      // Update user avatar in context
      if (updateUser && result && currentUser) {
        const updatedUser = {
          ...currentUser,
          avatar: {
            url: result.url,
            publicId: result.publicId
          }
        };
        updateUser(updatedUser);
      }

      // Call parent callback if provided
      if (onAvatarUpdate && result) {
        onAvatarUpdate({
          url: result.url,
          publicId: result.publicId
        });
      }
    } catch (error) {
      console.error('Error uploading avatar:', error);
      alert('Failed to upload avatar. Please try again.');
      // Reset avatar URL on error
      setAvatarUrl(user?.avatar?.url || currentUser?.avatar?.url);
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const renderAvatar = () => {
    // Use local state if available, otherwise fall back to props/context
    const displayUrl = avatarUrl !== null ? avatarUrl : (user?.avatar?.url || currentUser?.avatar?.url);
    
    if (displayUrl) {
      return (
        <img 
          src={displayUrl} 
          alt={user?.username || currentUser?.username || 'avatar'} 
          className="profile-avatar-img"
          key={displayUrl} // Force re-render when URL changes
          onError={(e) => {
            // Fallback to default if image fails to load
            console.error('Failed to load avatar image:', displayUrl);
            e.target.style.display = 'none';
          }}
        />
      );
    }
    
    // Default avatar
    return (
      <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
        <circle cx="40" cy="40" r="40" fill="#FFB8C0"/>
        <circle cx="40" cy="30" r="10" fill="#8B4513"/>
        <path d="M20 50 Q40 60 60 50" stroke="#8B4513" strokeWidth="5" fill="none" strokeLinecap="round"/>
      </svg>
    );
  };

  return (
    <div className="profile-header">
      <div className="profile-avatar-container">
        <div 
          className={`profile-avatar ${isOwnProfile ? 'editable' : ''}`}
          onClick={handleAvatarClick}
        >
          {renderAvatar()}
          {isOwnProfile && (
            <>
              <div className="avatar-overlay">
                <div className="avatar-edit-text">
                  {avatarUrl || user?.avatar?.url || currentUser?.avatar?.url ? 'Change' : 'Add'} profile picture
                </div>
              </div>
              {isUploading && (
                <div className="avatar-uploading">
                  <div className="uploading-spinner"></div>
                </div>
              )}
            </>
          )}
        </div>
        {isOwnProfile && (
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        )}
      </div>
      <div className="profile-info">
        <h1 className="profile-username">{user?.username || 'username'}</h1>
        <div className="profile-handle">u/{user?.username || 'username'}</div>
      </div>
    </div>
  );
};

export default ProfileHeader;
