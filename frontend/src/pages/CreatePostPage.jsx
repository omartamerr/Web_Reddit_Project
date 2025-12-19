import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import MainLayout from '../components/layout/MainLayout';
import { communitiesAPI, postsAPI, draftsAPI } from '../services/api';
import DraftsModal from '../components/modals/DraftsModal';
import { uploadPostImage } from '../services/uploadAPI';
import './CreatePostPage.css';

const CreatePostPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const { user, isLoading } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [filteredCommunities, setFilteredCommunities] = useState([]);
  const [selectedCommunity, setSelectedCommunity] = useState(null);
  const [isCommunityDropdownOpen, setIsCommunityDropdownOpen] = useState(false);
  const [communitySearch, setCommunitySearch] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [activeFormat, setActiveFormat] = useState({ bold: false, italic: false, strikethrough: false });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isDraftsModalOpen, setIsDraftsModalOpen] = useState(false);
  const [currentDraftId, setCurrentDraftId] = useState(null);
  
  const communityDropdownRef = useRef(null);
  const fileInputRef = useRef(null);
  const descriptionRef = useRef(null);

  // Get community from URL params if on /r/:communityName/create-post
  useEffect(() => {
    if (params.communityName) {
      const community = communities.find(c => c.name === params.communityName);
      if (community) {
        setSelectedCommunity(community);
      }
    } else if (location.state?.communityName) {
      const community = communities.find(c => c.name === location.state.communityName);
      if (community) {
        setSelectedCommunity(community);
      }
    }
  }, [params.communityName, location.state, communities]);

  // Fetch communities for dropdown
  useEffect(() => {
    if (user) {
      fetchCommunities();
    }
  }, [user]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (communityDropdownRef.current && !communityDropdownRef.current.contains(event.target)) {
        setIsCommunityDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Redirect if not logged in
  useEffect(() => {
    if (!isLoading && !user) {
      navigate('/login');
    }
  }, [user, isLoading, navigate]);

  const fetchCommunities = async () => {
    try {
      const response = await communitiesAPI.getAll();
      const allCommunities = response.data || [];
      
      // Filter to only communities the user is a member of
      if (user && user._id) {
        const userId = user._id.toString();
        const userCommunities = allCommunities.filter(community => {
          // Check if user is in members array
          if (!community.members || community.members.length === 0) return false;
          
          // Handle both populated and non-populated member arrays
          return community.members.some(member => {
            if (typeof member === 'object' && member._id) {
              return member._id.toString() === userId;
            }
            return member.toString() === userId;
          });
        });
        
        console.log('User communities found:', userCommunities.length, 'out of', allCommunities.length);
        setCommunities(userCommunities);
        setFilteredCommunities(userCommunities);
      } else {
        setCommunities([]);
        setFilteredCommunities([]);
      }
    } catch (err) {
      console.error('Error fetching communities:', err);
      setCommunities([]);
      setFilteredCommunities([]);
    }
  };

  // Filter communities based on search
  useEffect(() => {
    if (!communitySearch.trim()) {
      setFilteredCommunities(communities);
    } else {
      const searchLower = communitySearch.toLowerCase();
      const filtered = communities.filter(community =>
        community.name.toLowerCase().includes(searchLower)
      );
      setFilteredCommunities(filtered);
    }
  }, [communitySearch, communities]);

  const handleCommunitySelect = (community) => {
    setSelectedCommunity(community);
    setIsCommunityDropdownOpen(false);
    setCommunitySearch(''); // Clear search when selecting
  };

  const handleTitleChange = (e) => {
    const value = e.target.value;
    if (value.length <= 300) {
      setTitle(value);
    }
  };

  const handleDescriptionChange = (e) => {
    setDescription(e.target.value);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        setImageFile(file);
        const preview = URL.createObjectURL(file);
        setImagePreview(preview);
      } else {
        setError('Please select an image or video file');
      }
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        setImageFile(file);
        const preview = URL.createObjectURL(file);
        setImagePreview(preview);
      } else {
        setError('Please select an image or video file');
      }
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
      setImagePreview(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFormat = (command, e) => {
    e.preventDefault();
    const editor = descriptionRef.current;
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
    setDescription(editor.innerHTML);
    
    // Update active format state
    setActiveFormat({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      strikethrough: document.queryCommandState('strikethrough'),
    });
  };

  const handleSubmit = async (saveAsDraft = false) => {
    if (saveAsDraft) {
      // Save as draft
      try {
        setLoading(true);
        setError(null);

        let imageData = null;
        if (imageFile) {
          const uploadResponse = await uploadPostImage(imageFile);
          imageData = {
            url: uploadResponse.url,
            publicId: uploadResponse.publicId,
          };
        }

        // Convert HTML to plain text for content
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = description;
        const plainTextContent = tempDiv.textContent || tempDiv.innerText || '';

        const draftData = {
          title: title.trim(),
          content: plainTextContent.trim(),
          community: selectedCommunity?.name || null,
          image: imageData,
          draftId: currentDraftId,
        };

        const response = await draftsAPI.create(draftData);
        
        if (response.data) {
          setCurrentDraftId(response.data._id);
          // Clear the form
          setTitle('');
          setDescription('');
          setImageFile(null);
          if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
            setImagePreview(null);
          }
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
          setSelectedCommunity(null);
          setCurrentDraftId(null);
          if (descriptionRef.current) {
            descriptionRef.current.innerHTML = '';
          }
          setError(null);
        }
      } catch (err) {
        console.error('Error saving draft:', err);
        if (err.response?.data?.message) {
          setError(err.response.data.message);
        } else {
          setError('Failed to save draft. Please try again.');
        }
      } finally {
        setLoading(false);
      }
      return;
    }

    // Post normally
    if (!selectedCommunity) {
      setError('Please select a community');
      return;
    }

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      let imageData = null;
      if (imageFile) {
        const uploadResponse = await uploadPostImage(imageFile);
        imageData = {
          url: uploadResponse.url,
          publicId: uploadResponse.publicId,
        };
      }

      // Convert HTML to plain text for content
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = description;
      const plainTextContent = tempDiv.textContent || tempDiv.innerText || '';

      const postData = {
        title: title.trim(),
        content: plainTextContent.trim() || '',
        community: selectedCommunity.name,
        image: imageData,
      };

      const response = await postsAPI.create(postData);
      
      if (response.data) {
        // Delete draft if it exists
        if (currentDraftId) {
          try {
            await draftsAPI.delete(currentDraftId);
          } catch (err) {
            console.error('Error deleting draft:', err);
          }
        }
        navigate(`/r/${selectedCommunity.name}`);
      }
    } catch (err) {
      console.error('Error creating post:', err);
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to create post. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEditDraft = (draft) => {
    setTitle(draft.title || '');
    setDescription(draft.content || '');
    setCurrentDraftId(draft._id);
    
    // Set community if exists
    if (draft.community) {
      const community = communities.find(c => c.name === draft.community.name);
      if (community) {
        setSelectedCommunity(community);
      }
    } else {
      setSelectedCommunity(null);
    }

    // Handle image
    if (draft.image?.url) {
      setImagePreview(draft.image.url);
      setImageFile(null); // Will need to re-upload if user wants to change
    } else {
      setImageFile(null);
      setImagePreview(null);
    }

    // Set description HTML content
    if (descriptionRef.current) {
      descriptionRef.current.innerHTML = draft.content || '';
    }
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="create-post-page">
          <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>
        </div>
      </MainLayout>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <MainLayout>
      <div className="create-post-page">
        <div className="create-post-header">
          <h1 className="create-post-title">Create post</h1>
          <button className="drafts-link" onClick={() => setIsDraftsModalOpen(true)}>Drafts</button>
        </div>

        {/* Community Selection */}
        <div 
          className={`community-selector-wrapper ${isCommunityDropdownOpen ? 'dropdown-open' : ''}`}
          ref={communityDropdownRef}
        >
          <button
            className="community-selector"
            onClick={() => setIsCommunityDropdownOpen(!isCommunityDropdownOpen)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" className="community-icon">
              <circle cx="10" cy="10" r="10" fill="#FF4500" />
              <circle cx="10" cy="7" r="2" fill="white" />
              <path d="M6 13 Q10 16 14 13" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            </svg>
            <span className="community-selector-text">
              {selectedCommunity ? `r/${selectedCommunity.name}` : 'Select a community'}
            </span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="dropdown-chevron">
              <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          {isCommunityDropdownOpen && (
            <div className="community-dropdown">
              <input
                type="text"
                className="community-search-input"
                placeholder="Select a community"
                value={communitySearch}
                onChange={(e) => setCommunitySearch(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                autoFocus
              />
              {user && (
                <button
                  className="dropdown-item"
                  onClick={() => {
                    // Post to user profile (not implemented yet, but show option)
                    setIsCommunityDropdownOpen(false);
                  }}
                >
                  <div className="dropdown-item-icon" style={{ backgroundColor: '#FF69B4' }}>
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="white">
                      <circle cx="10" cy="10" r="10" fill="currentColor" />
                      <circle cx="10" cy="7" r="2" fill="white" />
                      <path d="M6 13 Q10 16 14 13" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div className="dropdown-item-content">
                    <div className="dropdown-item-name">u/{user.username}</div>
                    <div className="dropdown-item-meta">Your profile</div>
                  </div>
                </button>
              )}
              {filteredCommunities.length === 0 ? (
                <div className="dropdown-item" style={{ cursor: 'default', color: 'var(--text-color-secondary)' }}>
                  {communitySearch ? 'No communities found' : 'No communities available'}
                </div>
              ) : (
                filteredCommunities.map((community) => (
                  <button
                    key={community._id}
                    className={`dropdown-item ${selectedCommunity?._id === community._id ? 'selected' : ''}`}
                    onClick={() => handleCommunitySelect(community)}
                  >
                    <div className="dropdown-item-icon">
                      {community.icon?.url ? (
                        <img src={community.icon.url} alt={community.name} />
                      ) : (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                          <circle cx="12" cy="12" r="12" fill="#FF4500" />
                          <circle cx="12" cy="9" r="2.5" fill="white" />
                          <path d="M7 16 Q12 19 17 16" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
                        </svg>
                      )}
                    </div>
                    <div className="dropdown-item-content">
                      <div className="dropdown-item-name">r/{community.name}</div>
                      <div className="dropdown-item-meta">
                        {community.members?.length || 0} {community.members?.length === 1 ? 'member' : 'members'}
                        {community.members?.some(m => m.toString() === user?._id?.toString()) && ' · Subscribed'}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Title Section */}
        <div className="post-section">
          <label className="section-label">Title</label>
          <input
            type="text"
            className="title-input"
            placeholder="Title*"
            value={title}
            onChange={handleTitleChange}
            maxLength={300}
          />
          <div className="character-count">{title.length}/300</div>
        </div>

        {/* Description Section */}
        <div className="post-section">
          <label className="section-label">Description</label>
          <div className="description-wrapper">
            <div className="formatting-toolbar">
              <button
                className={`format-button ${activeFormat.bold ? 'active' : ''}`}
                onClick={(e) => handleFormat('bold', e)}
                title="Bold"
                type="button"
              >
                <strong>B</strong>
              </button>
              <button
                className={`format-button ${activeFormat.italic ? 'active' : ''}`}
                onClick={(e) => handleFormat('italic', e)}
                title="Italic"
                type="button"
              >
                <em>i</em>
              </button>
              <button
                className={`format-button ${activeFormat.strikethrough ? 'active' : ''}`}
                onClick={(e) => handleFormat('strikethrough', e)}
                title="Strikethrough"
                type="button"
              >
                <span style={{ textDecoration: 'line-through' }}>S</span>
              </button>
              <div className="toolbar-divider"></div>
              <button
                className="format-button"
                onClick={(e) => handleFormat('bullet', e)}
                title="Bullet List"
                type="button"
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
                className="format-button"
                onClick={(e) => handleFormat('number', e)}
                title="Numbered List"
                type="button"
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
                className="format-button"
                onClick={(e) => handleFormat('quote', e)}
                title="Quote"
                type="button"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M3 4C2 4 1 5 1 6v4c0 1 1 2 2 2h2V4H3zm8 0c-1 0-2 1-2 2v4c0 1 1 2 2 2h2V4h-2z" fill="currentColor"/>
                </svg>
              </button>
              <button
                className="format-button"
                onClick={(e) => handleFormat('code', e)}
                title="Code"
                type="button"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                  <path d="M6 4L2 8L6 12M10 4L14 8L10 12" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
            <div
              ref={descriptionRef}
              className="description-input"
              contentEditable
              data-placeholder="Body text (optional)"
              onInput={(e) => {
                setDescription(e.target.innerHTML);
                // Update active format state
                setActiveFormat({
                  bold: document.queryCommandState('bold'),
                  italic: document.queryCommandState('italic'),
                  strikethrough: document.queryCommandState('strikethrough'),
                });
              }}
              onBlur={() => {
                // Update description when losing focus
                if (descriptionRef.current) {
                  setDescription(descriptionRef.current.innerHTML);
                }
              }}
              suppressContentEditableWarning
            />
          </div>
        </div>

        {/* Image/Video Section */}
        <div className="post-section">
          <label className="section-label">Images & Video</label>
          <div
            className="media-upload-area"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            {imagePreview ? (
              <div className="media-preview">
                {imageFile?.type.startsWith('image/') ? (
                  <img src={imagePreview} alt="Preview" className="preview-image" />
                ) : (
                  <video src={imagePreview} controls className="preview-video" />
                )}
                <button
                  className="remove-media-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveImage();
                  }}
                  type="button"
                >
                  ×
                </button>
              </div>
            ) : (
              <div className="upload-placeholder">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <p>Drag and Drop or upload media</p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
          </div>
        </div>

        {error && (
          <div className="error-message">{error}</div>
        )}

        {/* Action Buttons */}
        <div className="post-actions">
          <button
            className="save-draft-button"
            onClick={() => handleSubmit(true)}
            disabled={loading || !!imageFile}
            title={imageFile ? 'Cannot save drafts with images' : 'Save Draft'}
          >
            Save Draft
          </button>
          <button
            className="post-button"
            onClick={() => handleSubmit(false)}
            disabled={loading || !title.trim() || !selectedCommunity}
          >
            {loading ? 'Posting...' : 'Post'}
          </button>
        </div>
      </div>
      <DraftsModal
        isOpen={isDraftsModalOpen}
        onClose={() => setIsDraftsModalOpen(false)}
        onEditDraft={handleEditDraft}
      />
    </MainLayout>
  );
};

export default CreatePostPage;

