import React, { useRef } from 'react';
import './CreateCommunityStep4.css';

const CreateCommunityStep4 = ({ banner, icon, onBannerChange, onIconChange, onBack, onSubmit, loading, error }) => {
  const bannerInputRef = useRef(null);
  const iconInputRef = useRef(null);

  const handleBannerClick = () => {
    bannerInputRef.current?.click();
  };

  const handleIconClick = () => {
    iconInputRef.current?.click();
  };

  const handleBannerChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onBannerChange(file);
    }
  };

  const handleIconChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onIconChange(file);
    }
  };

  const handleRemoveBanner = () => {
    onBannerChange(null);
    if (bannerInputRef.current) {
      bannerInputRef.current.value = '';
    }
  };

  const handleRemoveIcon = () => {
    onIconChange(null);
    if (iconInputRef.current) {
      iconInputRef.current.value = '';
    }
  };

  const bannerPreview = banner ? URL.createObjectURL(banner) : null;
  const iconPreview = icon ? URL.createObjectURL(icon) : null;

  return (
    <div className="create-community-step">
      <div className="step-header">
        <h2 className="step-title">Style your community</h2>
        <p className="step-description">
          Adding visual flair will catch new members attention and help establish your community's culture! You can update this at any time.
        </p>
      </div>

      <div className="step-content">
        <div className="style-container">
          <div className="style-fields">
            <div className="style-field">
              <label className="style-label">Banner</label>
              {bannerPreview ? (
                <div className="image-preview-container">
                  <img src={bannerPreview} alt="Banner preview" className="banner-preview" />
                  <button className="remove-image-button" onClick={handleRemoveBanner} aria-label="Remove banner">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>
              ) : (
                <button className="add-image-button" onClick={handleBannerClick}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  <span>Add</span>
                </button>
              )}
              <input
                ref={bannerInputRef}
                type="file"
                accept="image/*"
                onChange={handleBannerChange}
                style={{ display: 'none' }}
              />
            </div>

            <div className="style-field">
              <label className="style-label">Icon</label>
              {iconPreview ? (
                <div className="image-preview-container">
                  <img src={iconPreview} alt="Icon preview" className="icon-preview" />
                  <button className="remove-image-button" onClick={handleRemoveIcon} aria-label="Remove icon">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>
              ) : (
                <button className="add-image-button" onClick={handleIconClick}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  <span>Add</span>
                </button>
              )}
              <input
                ref={iconInputRef}
                type="file"
                accept="image/*"
                onChange={handleIconChange}
                style={{ display: 'none' }}
              />
            </div>
          </div>

          <div className="preview-panel">
            <div className="preview-card">
              <div className="preview-banner">
                {bannerPreview ? (
                  <img src={bannerPreview} alt="Banner" />
                ) : (
                  <div className="preview-banner-placeholder"></div>
                )}
              </div>
              <div className="preview-header">
                <div className="preview-icon-container">
                  {iconPreview ? (
                    <img src={iconPreview} alt="Icon" className="preview-icon-image" />
                  ) : (
                    <div className="preview-icon-placeholder">
                      <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                        <circle cx="20" cy="20" r="20" fill="#FF4500" />
                        <circle cx="20" cy="16" r="4" fill="white" />
                        <path d="M12 26 Q20 30 28 26" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round"/>
                      </svg>
                    </div>
                  )}
                </div>
                <div className="preview-info">
                  <div className="preview-name">r/communityname</div>
                  <div className="preview-stats">1 weekly visitor • 1 weekly contributor</div>
                </div>
              </div>
              <div className="preview-description">
                Your community description
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="error-message-container">
            <span className="error-message">{error}</span>
          </div>
        )}
      </div>

      <div className="step-footer">
        <div className="step-indicators">
          <span className="step-dot"></span>
          <span className="step-dot"></span>
          <span className="step-dot"></span>
          <span className="step-dot active"></span>
        </div>
        <div className="step-actions">
          <button className="back-button" onClick={onBack} disabled={loading}>
            Back
          </button>
          <button
            className="create-button"
            onClick={onSubmit}
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create Community'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateCommunityStep4;

