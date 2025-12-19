import React from 'react';
import GeminiTextLogo from '../../assets/images/logos/Gemini-Text-Logo.svg';
import './SummaryModal.css';

const SummaryModal = ({ isOpen, onClose, summary, loading, error }) => {
  if (!isOpen) return null;

  return (
    <div className="summary-modal-overlay" onClick={onClose}>
      <div className="summary-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="summary-modal-header">
          <div className="summary-modal-logo-container">
            <img src={GeminiTextLogo} alt="Gemini" className="summary-modal-logo" />
          </div>
          <button className="summary-modal-close" onClick={onClose} aria-label="Close">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="summary-modal-body">
          {loading && (
            <div className="summary-loading">
              <div className="summary-loading-animation">
                <div className="ai-loader"></div>
              </div>
              <p className="summary-loading-text">Summarizing the post...</p>
            </div>
          )}

          {error && (
            <div className="summary-error">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && summary && (
            <div className="summary-content">
              <h3 className="summary-title">Summary</h3>
              <div className="summary-text" dangerouslySetInnerHTML={{ __html: formatSummary(summary) }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Format summary text - convert bullet points and line breaks to HTML
const formatSummary = (text) => {
  if (!text) return '';
  
  // Split by newlines and format
  return text
    .split('\n')
    .filter(line => line.trim())
    .map(line => {
      const trimmed = line.trim();
      // Check if it's a bullet point (starts with •, -, *, or number)
      if (/^[•\-\*]/.test(trimmed) || /^\d+\./.test(trimmed)) {
        return `<div class="summary-bullet">${trimmed}</div>`;
      }
      return `<div class="summary-paragraph">${trimmed}</div>`;
    })
    .join('');
};

export default SummaryModal;


