import React, { useState } from 'react';
import { uploadPostImage } from '../../services/uploadAPI';
import './ImageUpload.css';

const ImageUpload = ({ onImageUploaded, onRemove }) => {
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.match('image.*')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must be less than 10MB');
      return;
    }

    setError(null);
    setUploading(true);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);

    try {
      // Upload image to Cloudinary
      const response = await uploadPostImage(file);
      
      // Cloudinary returns the full URL directly
      if (onImageUploaded) {
        onImageUploaded(response.url);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload image');
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    setError(null);
    if (onRemove) {
      onRemove();
    }
  };

  return (
    <div className="image-upload-container">
      {preview ? (
        <div className="image-preview">
          <img src={preview} alt="Preview" />
          <button 
            type="button" 
            className="remove-image-btn"
            onClick={handleRemove}
            aria-label="Remove image"
          >
            ×
          </button>
        </div>
      ) : (
        <label className="image-upload-label">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={uploading}
            className="image-upload-input"
          />
          <div className="image-upload-placeholder">
            {uploading ? (
              <span>Uploading...</span>
            ) : (
              <>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                <span>Upload Image</span>
              </>
            )}
          </div>
        </label>
      )}
      {error && <div className="image-upload-error">{error}</div>}
    </div>
  );
};

export default ImageUpload;

