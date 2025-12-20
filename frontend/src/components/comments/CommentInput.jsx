import React, { useState, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { commentsAPI } from '../../services/api';
import { uploadPostImage } from '../../services/uploadAPI';
import LoginPromptModal from '../modals/LoginPromptModal';
import './CommentInput.css';

const CommentInput = ({ postId, parentCommentId = null, onCommentAdded, onCancel }) => {
  const { user } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showFormatting, setShowFormatting] = useState(false);
  const [activeFormat, setActiveFormat] = useState({ bold: false, italic: false, strikethrough: false });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const contentRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleFormat = (command, e) => {
    e.preventDefault();
    const editor = contentRef.current;
    if (!editor) return;

    editor.focus();
    
    switch (command) {
      case 'bold':
        document.execCommand('bold', false, null);
        break;
      case 'italic':
        document.execCommand('italic', false, null);
        break;
      case 'strikethrough':
        document.execCommand('strikethrough', false, null);
        break;
      case 'quote':
        document.execCommand('formatBlock', false, 'blockquote');
        break;
      case 'code':
        document.execCommand('formatBlock', false, 'pre');
        break;
      case 'bullet':
        document.execCommand('insertUnorderedList', false, null);
        break;
      case 'number':
        document.execCommand('insertOrderedList', false, null);
        break;
      default:
        return;
    }
    
    // Update state with the HTML content
    setContent(editor.innerHTML);
    
    // Update active format state
    setActiveFormat({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      strikethrough: document.queryCommandState('strikethrough'),
    });
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      try {
        setLoading(true);
        const uploadResponse = await uploadPostImage(file);
        setImageFile(uploadResponse);
        setImagePreview(uploadResponse.url);
      } catch (err) {
        console.error('Error uploading image:', err);
        setError('Failed to upload image');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    if (!content.trim() && !imageFile) return;

    try {
      setLoading(true);
      setError(null);
      
      // Get text content from contentEditable div
      const textContent = contentRef.current?.textContent || content.trim();
      
      await commentsAPI.create(postId, {
        content: textContent,
        parentComment: parentCommentId,
        image: imageFile ? { url: imageFile.url, publicId: imageFile.publicId } : undefined,
      });
      
      // Clear form
      if (contentRef.current) {
        contentRef.current.innerHTML = '';
      }
      setContent('');
      setImageFile(null);
      setImagePreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      if (onCommentAdded) {
        onCommentAdded();
      }
    } catch (err) {
      console.error('Error creating comment:', err);
      if (err.response?.status === 401) {
        setShowLoginModal(true);
      } else {
        setError('Failed to post comment');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <>
        <div className="comment-input-container">
          <div className="comment-input-login-prompt">
            <p>You need to be logged in to comment.</p>
            <button 
              className="comment-login-button"
              onClick={() => setShowLoginModal(true)}
            >
              Login to Comment
            </button>
          </div>
        </div>
        <LoginPromptModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
          message="You need to be logged in to comment on posts."
        />
      </>
    );
  }

  return (
    <div className="comment-input-container">
      <form onSubmit={handleSubmit} className="comment-input-form">
        {showFormatting && (
          <div className="comment-formatting-toolbar">
            <button
              type="button"
              className={`format-button ${activeFormat.bold ? 'active' : ''}`}
              onClick={(e) => handleFormat('bold', e)}
              title="Bold"
            >
              <strong>B</strong>
            </button>
            <button
              type="button"
              className={`format-button ${activeFormat.italic ? 'active' : ''}`}
              onClick={(e) => handleFormat('italic', e)}
              title="Italic"
            >
              <em>i</em>
            </button>
            <button
              type="button"
              className={`format-button ${activeFormat.strikethrough ? 'active' : ''}`}
              onClick={(e) => handleFormat('strikethrough', e)}
              title="Strikethrough"
            >
              <span style={{ textDecoration: 'line-through' }}>S</span>
            </button>
            <div className="toolbar-divider"></div>
            <button
              type="button"
              className="format-button"
              onClick={(e) => handleFormat('bullet', e)}
              title="Bullet List"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <circle cx="4" cy="8" r="1.5"/>
                <circle cx="4" cy="4" r="1.5"/>
                <circle cx="4" cy="12" r="1.5"/>
                <line x1="7" y1="8" x2="12" y2="8" stroke="currentColor" strokeWidth="1.5"/>
                <line x1="7" y1="4" x2="12" y2="4" stroke="currentColor" strokeWidth="1.5"/>
                <line x1="7" y1="12" x2="12" y2="12" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
            </button>
            <button
              type="button"
              className="format-button"
              onClick={(e) => handleFormat('number', e)}
              title="Numbered List"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <text x="2" y="12" fontSize="10" fill="currentColor">1.</text>
                <line x1="6" y1="4" x2="12" y2="4" stroke="currentColor" strokeWidth="1.5"/>
                <text x="2" y="12" fontSize="10" fill="currentColor">2.</text>
                <line x1="6" y1="8" x2="12" y2="8" stroke="currentColor" strokeWidth="1.5"/>
                <line x1="6" y1="12" x2="12" y2="12" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
            </button>
            <div className="toolbar-divider"></div>
            <button
              type="button"
              className="format-button"
              onClick={(e) => handleFormat('quote', e)}
              title="Quote"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M3 4C2 4 1 5 1 6v4c0 1 1 2 2 2h2V4H3zm8 0c-1 0-2 1-2 2v4c0 1 1 2 2 2h2V4h-2z" fill="currentColor"/>
              </svg>
            </button>
            <button
              type="button"
              className="format-button"
              onClick={(e) => handleFormat('code', e)}
              title="Code"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                <path d="M6 4L2 8L6 12M10 4L14 8L10 12" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
        )}
        
        {imagePreview && (
          <div className="comment-image-preview">
            <img src={imagePreview} alt="Preview" />
            <button
              type="button"
              className="remove-image-button"
              onClick={handleRemoveImage}
            >
              ×
            </button>
          </div>
        )}
        
        <div
          ref={contentRef}
          className="comment-input-textarea"
          contentEditable
          data-placeholder="Join the conversation"
          onInput={(e) => {
            setContent(e.target.innerHTML);
            setActiveFormat({
              bold: document.queryCommandState('bold'),
              italic: document.queryCommandState('italic'),
              strikethrough: document.queryCommandState('strikethrough'),
            });
          }}
          suppressContentEditableWarning
        />
        
        {error && <div className="comment-input-error">{error}</div>}
        
        <div className="comment-input-bottom">
          <div className="comment-input-options">
            <button
              type="button"
              className="comment-option-button"
              onClick={() => fileInputRef.current?.click()}
              title="Upload image"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
            </button>
            <button
              type="button"
              className={`comment-option-button ${showFormatting ? 'active' : ''}`}
              onClick={() => setShowFormatting(!showFormatting)}
              title="Formatting options"
            >
              <span className="format-button-text">Aa</span>
            </button>
          </div>
          
          <div className="comment-input-actions">
            {onCancel && (
              <button 
                type="button"
                className="comment-cancel-button"
                onClick={() => {
                  if (contentRef.current) {
                    contentRef.current.innerHTML = '';
                  }
                  setContent('');
                  setImageFile(null);
                  setImagePreview(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                  if (onCancel) onCancel();
                }}
              >
                Cancel
              </button>
            )}
            <button 
              type="submit" 
              className="comment-submit-button"
              disabled={loading || (!content.trim() && !imageFile)}
            >
              {loading ? 'Posting...' : 'Comment'}
            </button>
          </div>
        </div>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
      </form>
      <LoginPromptModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        message="You need to be logged in to comment on posts."
      />
    </div>
  );
};

export default CommentInput;

