import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { communitiesAPI } from '../../services/api';
import { uploadCommunityBanner, uploadCommunityIcon } from '../../services/uploadAPI';
import './ProfileSettingsModal.css';

const CommunitySettingsModal = ({ isOpen, onClose, community, onUpdate }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [banner, setBanner] = useState(null);
  const [icon, setIcon] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadingIcon, setUploadingIcon] = useState(false);
  const bannerInputRef = useRef(null);
  const iconInputRef = useRef(null);

  useEffect(() => {
    if (isOpen && community) {
      setFormData({
        name: community.name || '',
        description: community.description || '',
      });
      setBanner(community.banner || null);
      setIcon(community.icon || null);
      setErrors({});
    }
  }, [isOpen, community]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleBannerClick = () => {
    if (bannerInputRef.current) {
      bannerInputRef.current.click();
    }
  };

  const handleIconClick = () => {
    if (iconInputRef.current) {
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
      setBanner(result);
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
      setIcon(result);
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

  const validate = () => {
    const newErrors = {};

    if (!formData.name || formData.name.trim() === '') {
      newErrors.name = 'Community name is required';
    } else if (formData.name.length > 21) {
      newErrors.name = 'Community name must be 21 characters or less';
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.name)) {
      newErrors.name = 'Community name can only contain letters, numbers, and underscores';
    }

    if (formData.description && formData.description.length > 500) {
      newErrors.description = 'Description must be 500 characters or less';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }

    try {
      setLoading(true);
      const updateData = {
        newName: formData.name.trim() !== community.name ? formData.name.trim() : undefined,
        description: formData.description.trim(),
        banner: banner,
        icon: icon,
      };

      const response = await communitiesAPI.update(community.name, updateData);

      const nameChanged = response.data.name !== community.name;

      if (onUpdate) {
        onUpdate(response.data);
      }

      onClose();
      
      // Navigate to new community URL if name changed
      if (nameChanged) {
        navigate(`/r/${response.data.name}`);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update community';
      if (errorMessage.includes('name') || errorMessage.includes('Name')) {
        setErrors({ name: errorMessage });
      } else {
        setErrors({ general: errorMessage });
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="profile-settings-modal-overlay" onClick={onClose}>
      <div className="profile-settings-modal" onClick={(e) => e.stopPropagation()}>
        <button className="profile-settings-close-button" onClick={onClose} aria-label="Close">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>

        <div className="profile-settings-header">
          <h2 className="profile-settings-title">Edit Community</h2>
          <p className="profile-settings-description">Update your community information</p>
        </div>

        <form className="profile-settings-form" onSubmit={handleSubmit}>
          {errors.general && (
            <div className="profile-settings-error-message">{errors.general}</div>
          )}

          {/* Banner Upload */}
          <div className="profile-settings-field">
            <label className="profile-settings-label">Community Banner</label>
            <div 
              className="community-modal-banner"
              onClick={handleBannerClick}
              style={banner?.url ? {
                backgroundImage: `url(${banner.url})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
              } : {}}
            >
              {!banner?.url && (
                <div className="community-modal-banner-placeholder">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                    <rect width="48" height="48" fill="#FF4500" opacity="0.1"/>
                    <path d="M24 15L30 24H18L24 15Z" fill="#FF4500" opacity="0.3"/>
                  </svg>
                </div>
              )}
              <div className="community-modal-banner-overlay">
                <div className="community-modal-banner-text">
                  {uploadingBanner ? 'Uploading...' : (banner?.url ? 'Change banner' : 'Add banner')}
                </div>
              </div>
              <input
                ref={bannerInputRef}
                type="file"
                accept="image/*"
                onChange={handleBannerChange}
                style={{ display: 'none' }}
              />
            </div>
          </div>

          {/* Icon Upload */}
          <div className="profile-settings-field">
            <label className="profile-settings-label">Community Icon</label>
            <div 
              className="community-modal-icon"
              onClick={handleIconClick}
            >
              {icon?.url ? (
                <img src={icon.url} alt="Community icon" />
              ) : (
                <div className="community-modal-icon-placeholder">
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
                </div>
              )}
              <div className="community-modal-icon-overlay">
                <div className="community-modal-icon-text">
                  {uploadingIcon ? 'Uploading...' : (icon?.url ? 'Change' : 'Add')}
                </div>
              </div>
              <input
                ref={iconInputRef}
                type="file"
                accept="image/*"
                onChange={handleIconChange}
                style={{ display: 'none' }}
              />
            </div>
          </div>

          <div className="profile-settings-field">
            <label className="profile-settings-label">
              Community Name
              <span className="profile-settings-required">*</span>
            </label>
            <input
              type="text"
              className={`profile-settings-input ${errors.name ? 'error' : ''}`}
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Enter community name"
              maxLength={21}
            />
            {errors.name && (
              <div className="profile-settings-field-error">{errors.name}</div>
            )}
            <div className="profile-settings-field-footer">
              <span className={`profile-settings-char-count ${formData.name.length > 21 ? 'error' : ''}`}>
                {formData.name.length}/21
              </span>
            </div>
          </div>

          <div className="profile-settings-field">
            <label className="profile-settings-label">
              Community Description
            </label>
            <textarea
              className={`profile-settings-textarea ${errors.description ? 'error' : ''}`}
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Describe your community"
              maxLength={500}
              rows={4}
            />
            {errors.description && (
              <div className="profile-settings-field-error">{errors.description}</div>
            )}
            <div className="profile-settings-field-footer">
              <span className={`profile-settings-char-count ${formData.description.length > 500 ? 'error' : ''}`}>
                {formData.description.length}/500
              </span>
            </div>
          </div>

          <div className="profile-settings-actions">
            <button
              type="button"
              className="profile-settings-cancel-button"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="profile-settings-save-button"
              disabled={loading || uploadingBanner || uploadingIcon}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CommunitySettingsModal;

