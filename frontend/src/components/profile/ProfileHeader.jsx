import React, { useState, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { uploadAvatar } from '../../services/uploadAPI';
import './ProfileHeader.css';

const ProfileHeader = ({ user, isOwnProfile, onAvatarUpdate }) => {
  const { user: currentUser, updateUser } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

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
      
      // Update user avatar in context
      if (updateUser && result) {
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
      if (onAvatarUpdate) {
        onAvatarUpdate(result);
      }
    } catch (error) {
      console.error('Error uploading avatar:', error);
      alert('Failed to upload avatar. Please try again.');
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const renderAvatar = () => {
    const avatarUrl = user?.avatar?.url || currentUser?.avatar?.url;
    
    if (avatarUrl) {
      return <img src={avatarUrl} alt={user?.username || 'avatar'} className="profile-avatar-img" />;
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
                  {user?.avatar?.url || currentUser?.avatar?.url ? 'Change' : 'Add'} profile picture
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
