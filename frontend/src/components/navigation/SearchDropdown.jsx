import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { communitiesAPI, authAPI } from '../../services/api';
import './SearchDropdown.css';

const SearchDropdown = ({ 
  searchQuery, 
  isOpen, 
  onClose, 
  currentCommunity,
  currentUser,
  onCommunityFilterRemove,
  onUserFilterRemove
}) => {
  const [communities, setCommunities] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      // Show recommendations if search is empty
      setShowRecommendations(!searchQuery || searchQuery.trim() === '');
      
      // Fetch communities for recommendations or filtering
      if (!searchQuery || searchQuery.trim() === '') {
        fetchAllData();
      }
    }
  }, [isOpen]);

  // Fetch communities when search query changes (for filtering)
  useEffect(() => {
    if (isOpen && searchQuery && searchQuery.trim() !== '') {
      fetchAllData();
    }
  }, [searchQuery, isOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        // Don't close if clicking on search input or search bar
        if (!event.target.closest('.search-bar') && !event.target.closest('.search-container')) {
          onClose();
        }
      }
    };

    if (isOpen) {
      // Use setTimeout to allow click events to register first
      setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside);
      }, 100);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [communitiesResponse, usersResponse] = await Promise.all([
        communitiesAPI.getAll(),
        searchQuery && searchQuery.trim() !== '' ? authAPI.searchUsers(searchQuery) : Promise.resolve({ data: [] })
      ]);
      setCommunities(communitiesResponse.data || []);
      setUsers(usersResponse.data || []);
    } catch (error) {
      console.error('Error fetching data for search:', error);
      setCommunities([]);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter communities and users based on search query
  const filteredCommunities = React.useMemo(() => {
    if (!searchQuery || searchQuery.trim() === '') {
      return showRecommendations ? communities.slice(0, 5) : [];
    }
    const query = searchQuery.toLowerCase().trim();
    return communities.filter(community => 
      community.name.toLowerCase().includes(query)
    ).slice(0, 10);
  }, [searchQuery, communities, showRecommendations]);

  // Fetch users when search query changes
  useEffect(() => {
    const fetchUsers = async () => {
      if (searchQuery && searchQuery.trim() !== '') {
        try {
          const response = await authAPI.searchUsers(searchQuery);
          setUsers(response.data || []);
        } catch (error) {
          console.error('Error searching users:', error);
          setUsers([]);
        }
      } else {
        setUsers([]);
      }
    };

    if (isOpen) {
      fetchUsers();
    }
  }, [searchQuery, isOpen]);

  const handleCommunityClick = (e, communityName) => {
    e.preventDefault();
    e.stopPropagation();
    // Remove current community/user filter state (without navigating)
    if (currentCommunity && onCommunityFilterRemove) {
      onCommunityFilterRemove(false);
    }
    if (currentUser && onUserFilterRemove) {
      onUserFilterRemove(false);
    }
    // Navigate to new community
    navigate(`/r/${communityName}`);
    onClose();
  };

  const handleUserClick = (e, username) => {
    e.preventDefault();
    e.stopPropagation();
    // Remove current community/user filter state (without navigating)
    if (currentCommunity && onCommunityFilterRemove) {
      onCommunityFilterRemove(false);
    }
    if (currentUser && onUserFilterRemove) {
      onUserFilterRemove(false);
    }
    // Navigate to user profile
    navigate(`/u/${username}`);
    onClose();
  };

  if (!isOpen) return null;

  const hasResults = filteredCommunities.length > 0 || users.length > 0;
  const showNoResults = searchQuery && searchQuery.trim() !== '' && !hasResults && !loading;

  return (
    <div className="search-dropdown" ref={dropdownRef}>
      {loading && (
        <div className="search-dropdown-loading">
          <div>Loading...</div>
        </div>
      )}

      {!loading && (
        <>
          {showRecommendations && !searchQuery && (
            <div className="search-recommendations">
              <div className="search-section-title">RECOMMENDATIONS</div>
              <div className="search-recommendation-item">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04 0.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z" fill="currentColor"/>
                </svg>
                <span>Try searching for communities or people</span>
              </div>
            </div>
          )}

          {filteredCommunities.length > 0 && (
            <div className="search-section">
              <div className="search-section-title">COMMUNITIES</div>
              {filteredCommunities.map((community) => (
                <div
                  key={community._id || community.name}
                  className="search-result-item"
                  onClick={(e) => handleCommunityClick(e, community.name)}
                  onMouseDown={(e) => e.preventDefault()}
                >
                  <div className="search-result-icon">
                    {community.icon?.url ? (
                      <img src={community.icon.url} alt={community.name} />
                    ) : (
                      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                        <circle cx="16" cy="16" r="16" fill="#FF4500" />
                        <circle cx="16" cy="12" r="4" fill="white" />
                        <path d="M10 20 Q16 24 22 20" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
                      </svg>
                    )}
                  </div>
                  <div className="search-result-content">
                    <div className="search-result-name">r/{community.name}</div>
                    <div className="search-result-meta">
                      {community.members?.length || 0} members
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {users.length > 0 && (
            <div className="search-section">
              <div className="search-section-title">PEOPLE</div>
              {users.map((user) => (
                <div
                  key={user._id || user.username}
                  className="search-result-item"
                  onClick={(e) => handleUserClick(e, user.username)}
                  onMouseDown={(e) => e.preventDefault()}
                >
                  <div className="search-result-icon">
                    {user.avatar?.url ? (
                      <img src={user.avatar.url} alt={user.username} />
                    ) : (
                      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                        <circle cx="16" cy="16" r="16" fill="#FFB8C0" />
                        <circle cx="16" cy="12" r="4" fill="#8B4513" />
                        <path d="M10 20 Q16 24 22 20" stroke="#8B4513" strokeWidth="2" fill="none" strokeLinecap="round" />
                      </svg>
                    )}
                  </div>
                  <div className="search-result-content">
                    <div className="search-result-name">u/{user.username}</div>
                    <div className="search-result-meta">User</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {showNoResults && (
            <div className="search-no-results">
              <div>No results found</div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SearchDropdown;

