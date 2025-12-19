import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { authAPI } from '../../services/api';
import './ProfileSettingsModal.css';

const ProfileSettingsModal = ({ isOpen, onClose }) => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    bio: '',
    gender: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && user) {
      setFormData({
        username: user.username || '',
        bio: user.bio || '',
        gender: user.gender || '',
      });
      setErrors({});
    }
  }, [isOpen, user]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};

    // Username validation
    if (!formData.username || formData.username.trim() === '') {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    } else if (formData.username.length > 21) {
      newErrors.username = 'Username must be 21 characters or less';
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = 'Username can only contain letters, numbers, and underscores';
    }

    // Bio validation
    if (formData.bio && formData.bio.length > 500) {
      newErrors.bio = 'Bio must be 500 characters or less';
    }

    // Gender validation
    if (formData.gender && formData.gender !== 'male' && formData.gender !== 'female') {
      newErrors.gender = 'Please select a valid gender option';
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
      const response = await authAPI.updateProfile({
        username: formData.username.trim(),
        bio: formData.bio.trim(),
        gender: formData.gender,
      });

      // Check if username changed
      const usernameChanged = response.data.username !== user.username;
      
      // Update user in context
      if (updateUser) {
        updateUser({
          ...user,
          username: response.data.username,
          bio: response.data.bio,
          gender: response.data.gender,
        });
      }

      onClose();
      
      // Navigate to new profile URL if username changed
      if (usernameChanged) {
        navigate(`/u/${response.data.username}`);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update profile';
      if (errorMessage.includes('Username')) {
        setErrors({ username: errorMessage });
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
          <h2 className="profile-settings-title">Edit Profile</h2>
          <p className="profile-settings-description">Update your profile information</p>
        </div>

        <form className="profile-settings-form" onSubmit={handleSubmit}>
          {errors.general && (
            <div className="profile-settings-error-message">{errors.general}</div>
          )}

          <div className="profile-settings-field">
            <label className="profile-settings-label">
              Public Name
              <span className="profile-settings-required">*</span>
            </label>
            <input
              type="text"
              className={`profile-settings-input ${errors.username ? 'error' : ''}`}
              value={formData.username}
              onChange={(e) => handleChange('username', e.target.value)}
              placeholder="Enter your username"
              maxLength={21}
            />
            {errors.username && (
              <div className="profile-settings-field-error">{errors.username}</div>
            )}
            <div className="profile-settings-field-footer">
              <span className={`profile-settings-char-count ${formData.username.length > 21 ? 'error' : ''}`}>
                {formData.username.length}/21
              </span>
            </div>
          </div>

          <div className="profile-settings-field">
            <label className="profile-settings-label">
              Profile Description
            </label>
            <textarea
              className={`profile-settings-textarea ${errors.bio ? 'error' : ''}`}
              value={formData.bio}
              onChange={(e) => handleChange('bio', e.target.value)}
              placeholder="Tell us about yourself"
              maxLength={500}
              rows={4}
            />
            {errors.bio && (
              <div className="profile-settings-field-error">{errors.bio}</div>
            )}
            <div className="profile-settings-field-footer">
              <span className={`profile-settings-char-count ${formData.bio.length > 500 ? 'error' : ''}`}>
                {formData.bio.length}/500
              </span>
            </div>
          </div>

          <div className="profile-settings-field">
            <label className="profile-settings-label">Gender</label>
            <div className="profile-settings-radio-group">
              <label className="profile-settings-radio-label">
                <input
                  type="radio"
                  name="gender"
                  value="male"
                  checked={formData.gender === 'male'}
                  onChange={(e) => handleChange('gender', e.target.value)}
                />
                <span>Male</span>
              </label>
              <label className="profile-settings-radio-label">
                <input
                  type="radio"
                  name="gender"
                  value="female"
                  checked={formData.gender === 'female'}
                  onChange={(e) => handleChange('gender', e.target.value)}
                />
                <span>Female</span>
              </label>
              <label className="profile-settings-radio-label">
                <input
                  type="radio"
                  name="gender"
                  value=""
                  checked={formData.gender === ''}
                  onChange={(e) => handleChange('gender', e.target.value)}
                />
                <span>Prefer not to say</span>
              </label>
            </div>
            {errors.gender && (
              <div className="profile-settings-field-error">{errors.gender}</div>
            )}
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
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileSettingsModal;

