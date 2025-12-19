import React, { useState, useEffect } from 'react';
import './CreateCommunityStep3.css';

const CreateCommunityStep3 = ({ name, description, onNameChange, onDescriptionChange, onNext, onBack, error }) => {
  const [nameError, setNameError] = useState('');
  const [descriptionError, setDescriptionError] = useState('');

  useEffect(() => {
    if (error) {
      if (error.includes('already exists') || error.includes('taken')) {
        setNameError('This community name is already taken');
      } else {
        setNameError(error);
      }
    } else {
      setNameError('');
    }
  }, [error]);

  const validateName = (value) => {
    if (value.length > 21) {
      setNameError('Community name must be 21 characters or less');
      return false;
    }
    if (value.length === 0) {
      setNameError('');
      return false;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(value)) {
      setNameError('Community name can only contain letters, numbers, and underscores');
      return false;
    }
    setNameError('');
    return true;
  };

  const handleNameChange = (e) => {
    const value = e.target.value;
    validateName(value);
    onNameChange(value);
  };

  const validateDescription = (value) => {
    if (value.length === 0) {
      setDescriptionError('');
      return false;
    }
    setDescriptionError('');
    return true;
  };

  const handleDescriptionChange = (e) => {
    const value = e.target.value;
    validateDescription(value);
    onDescriptionChange(value);
  };

  const canProceed = name.trim().length > 0 && 
                     description.trim().length > 0 && 
                     nameError === '' && 
                     name.length <= 21;

  return (
    <div className="create-community-step">
      <div className="step-header">
        <h2 className="step-title">Tell us about your community</h2>
        <p className="step-description">
          A name and description help people understand what your community is all about.
        </p>
      </div>

      <div className="step-content">
        <div className="form-container">
          <div className="form-fields">
            <div className="form-field">
              <label htmlFor="community-name" className="field-label">
                Community name *
              </label>
              <input
                id="community-name"
                type="text"
                className={`name-input ${nameError ? 'error' : ''}`}
                value={name}
                onChange={handleNameChange}
                placeholder="Community name"
                maxLength={21}
              />
              <div className="field-footer">
                <span className={`char-count ${name.length > 21 ? 'error' : ''}`}>
                  {name.length}/21
                </span>
                {nameError && <span className="error-message">{nameError}</span>}
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="community-description" className="field-label">
                Description *
              </label>
              <textarea
                id="community-description"
                className="description-input"
                value={description}
                onChange={handleDescriptionChange}
                placeholder="Your community description"
                rows={6}
              />
              <div className="field-footer">
                <span className="char-count">{description.length}</span>
                {descriptionError && <span className="error-message">{descriptionError}</span>}
              </div>
            </div>
          </div>

          <div className="preview-panel">
            <div className="preview-card">
              <div className="preview-header">
                <div className="preview-icon">
                  <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="20" fill="#FF4500" />
                    <circle cx="20" cy="16" r="4" fill="white" />
                    <path d="M12 26 Q20 30 28 26" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round"/>
                  </svg>
                </div>
                <div className="preview-info">
                  <div className="preview-name">
                    {name.trim() || 'communityname'}
                  </div>
                  <div className="preview-stats">1 weekly visitor • 1 weekly contributor</div>
                </div>
              </div>
              <div className="preview-description">
                {description.trim() || 'Your community description'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="step-footer">
        <div className="step-indicators">
          <span className="step-dot"></span>
          <span className="step-dot"></span>
          <span className="step-dot active"></span>
          <span className="step-dot"></span>
        </div>
        <div className="step-actions">
          <button className="back-button" onClick={onBack}>
            Back
          </button>
          <button
            className={`next-button ${canProceed ? 'enabled' : 'disabled'}`}
            onClick={canProceed ? onNext : undefined}
            disabled={!canProceed}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateCommunityStep3;

