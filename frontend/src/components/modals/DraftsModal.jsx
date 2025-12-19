import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { draftsAPI } from '../../services/api';
import './DraftsModal.css';

const DraftsModal = ({ isOpen, onClose, onEditDraft }) => {
  const { user } = useAuth();
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && user) {
      fetchDrafts();
    }
  }, [isOpen, user]);

  const fetchDrafts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await draftsAPI.getAll();
      setDrafts(response.data || []);
    } catch (err) {
      console.error('Error fetching drafts:', err);
      setError('Failed to load drafts');
      setDrafts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (draftId) => {
    try {
      const response = await draftsAPI.getById(draftId);
      if (response.data) {
        onEditDraft(response.data);
        onClose();
      }
    } catch (err) {
      console.error('Error fetching draft:', err);
      setError('Failed to load draft');
    }
  };

  const handleDelete = async (draftId) => {
    if (!window.confirm('Are you sure you want to delete this draft?')) {
      return;
    }

    try {
      await draftsAPI.delete(draftId);
      setDrafts(drafts.filter(draft => draft._id !== draftId));
    } catch (err) {
      console.error('Error deleting draft:', err);
      setError('Failed to delete draft');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="drafts-modal-overlay" onClick={onClose}>
      <div className="drafts-modal" onClick={(e) => e.stopPropagation()}>
        <div className="drafts-modal-header">
          <h2 className="drafts-modal-title">
            Drafts <span className="drafts-count">{drafts.length}/20</span>
          </h2>
          <button className="drafts-close-button" onClick={onClose} aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="drafts-modal-content">
          {loading ? (
            <div className="drafts-loading">Loading drafts...</div>
          ) : error ? (
            <div className="drafts-error">{error}</div>
          ) : drafts.length === 0 ? (
            <div className="drafts-empty">No drafts yet</div>
          ) : (
            <div className="drafts-list">
              {drafts.map((draft) => (
                <div key={draft._id} className="draft-item">
                  <div className="draft-item-content">
                    <div className="draft-item-header">
                      <span className="draft-status">Editing</span>
                      <span className="draft-separator">•</span>
                      <span className="draft-title">{draft.title || 'Untitled'}</span>
                    </div>
                    <div className="draft-item-meta">
                      <span className="draft-author">u/{draft.author?.username || 'Unknown'}</span>
                      <span className="draft-separator">•</span>
                      <span className="draft-time">Edited {draft.timeAgo || 'recently'}</span>
                    </div>
                  </div>
                  <div className="draft-item-actions">
                    <button
                      className="draft-action-button"
                      onClick={() => handleEdit(draft._id)}
                      title="Edit"
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                        <path d="M11.5 2.5L13.5 4.5M2 14L10 6L10 6L2 14Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                    <button
                      className="draft-action-button"
                      onClick={() => handleDelete(draft._id)}
                      title="Delete"
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                        <path d="M4 4L12 12M4 12L12 4" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DraftsModal;

