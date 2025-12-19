import React from 'react';
import './CreateCommunityStep2.css';

const CreateCommunityStep2 = ({ privacy, onPrivacyChange, onNext, onBack }) => {
  return (
    <div className="create-community-step">
      <div className="step-header">
        <h2 className="step-title">What kind of community is this?</h2>
        <p className="step-description">
          Decide who can view and contribute to your community. Only public communities show up in search. Important: Once set, you will need to submit a request to change your community type.
        </p>
      </div>

      <div className="step-content">
        <div className="privacy-options">
          <label className={`privacy-option ${privacy === 'public' ? 'selected' : ''}`}>
            <input
              type="radio"
              name="privacy"
              value="public"
              checked={privacy === 'public'}
              onChange={(e) => onPrivacyChange(e.target.value)}
            />
            <div className="privacy-option-content">
              <div className="privacy-icon">🌐</div>
              <div className="privacy-details">
                <div className="privacy-title">Public</div>
                <div className="privacy-description">
                  Anyone can view, post, and comment to this community.
                </div>
              </div>
              <div className="radio-button">
                {privacy === 'public' && <div className="radio-button-inner"></div>}
              </div>
            </div>
          </label>

          <div className="privacy-divider"></div>

          <label className={`privacy-option ${privacy === 'restricted' ? 'selected' : ''}`}>
            <input
              type="radio"
              name="privacy"
              value="restricted"
              checked={privacy === 'restricted'}
              onChange={(e) => onPrivacyChange(e.target.value)}
            />
            <div className="privacy-option-content">
              <div className="privacy-icon">👁️</div>
              <div className="privacy-details">
                <div className="privacy-title">Restricted</div>
                <div className="privacy-description">
                  Anyone can view, but only approved users can contribute.
                </div>
              </div>
              <div className="radio-button">
                {privacy === 'restricted' && <div className="radio-button-inner"></div>}
              </div>
            </div>
          </label>
        </div>

        <div className="legal-text">
          By continuing, you agree to our{' '}
          <a href="/mod-code-of-conduct" target="_blank" rel="noopener noreferrer">
            Mod Code of Conduct
          </a>{' '}
          and acknowledge that you understand the{' '}
          <a href="/rules" target="_blank" rel="noopener noreferrer">
            Reddit Rules
          </a>
          .
        </div>
      </div>

      <div className="step-footer">
        <div className="step-indicators">
          <span className="step-dot"></span>
          <span className="step-dot active"></span>
          <span className="step-dot"></span>
          <span className="step-dot"></span>
        </div>
        <div className="step-actions">
          <button className="back-button" onClick={onBack}>
            Back
          </button>
          <button className="next-button enabled" onClick={onNext}>
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateCommunityStep2;

