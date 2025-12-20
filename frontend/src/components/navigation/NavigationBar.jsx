import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useChat } from '../../contexts/ChatContext';
import { notificationsAPI } from '../../services/api';
import './NavigationBar.css';
import RedditLogo from '../../assets/images/logos/Written-logo.svg';
import SnooIcon from '../../assets/images/logos/photo-logo.svg';
import QRIcon from '../../assets/images/icons/scan-qr.svg';
import OpenChatIcon from '../../assets/images/icons/Open-Chat.svg';
import CreateCommunityIcon from '../../assets/images/icons/Create-Community.svg';
import OpenInboxIcon from '../../assets/images/icons/Open-Inbox.svg';
import QRCodeModal from '../modals/QRCodeModal';
import ProfileDropdown from './ProfileDropdown';
import SearchDropdown from './SearchDropdown';
import NotificationsDropdown from './NotificationsDropdown';

const NavigationBar = () => {
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [shouldRemoveCommunityFilter, setShouldRemoveCommunityFilter] = useState(false);
  const [shouldRemoveUserFilter, setShouldRemoveUserFilter] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const searchInputRef = useRef(null);
  const notificationsButtonRef = useRef(null);
  const { user, logout, isDarkMode, toggleDarkMode } = useAuth();
  const { openChat } = useChat();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Extract community name from URL if on community page
  const communityMatch = location.pathname.match(/^\/r\/([^/]+)/);
  const currentCommunity = communityMatch ? communityMatch[1] : null;
  
  // Extract username from URL if on user profile page
  const userMatch = location.pathname.match(/^\/u\/([^/]+)/);
  const currentUser = userMatch ? userMatch[1] : null;

  // Reset filter states and clear search when URL changes (user navigated to new page)
  // This ensures the filter tag shows correctly when navigating to a new community/user
  useEffect(() => {
    // Clear search query first to prevent the typing effect from interfering
    setSearchQuery('');
    // Reset filter removal flags to show the filter tag for the new page
    if (currentCommunity) {
      setShouldRemoveCommunityFilter(false);
    }
    if (currentUser) {
      setShouldRemoveUserFilter(false);
    }
  }, [location.pathname]);

  // Remove community/user filter when user starts typing
  useEffect(() => {
    if (searchQuery && searchQuery.trim() !== '') {
      if (currentCommunity && !shouldRemoveCommunityFilter) {
        setShouldRemoveCommunityFilter(true);
      }
      if (currentUser && !shouldRemoveUserFilter) {
        setShouldRemoveUserFilter(true);
      }
    }
  }, [searchQuery, currentCommunity, currentUser, shouldRemoveCommunityFilter, shouldRemoveUserFilter]);

  const handleSearchFocus = () => {
    // Open dropdown when search input is focused
    setIsSearchOpen(true);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    
    // If user starts typing and we're on a community/user page, remove the filter
    if (value && value.trim() !== '') {
      if (currentCommunity) {
        setShouldRemoveCommunityFilter(true);
      }
      if (currentUser) {
        setShouldRemoveUserFilter(true);
      }
    }
  };

  const handleSearchBlur = (e) => {
    // Don't close if clicking on dropdown or search container
    const relatedTarget = e.relatedTarget;
    if (relatedTarget && (
      relatedTarget.closest('.search-dropdown') || 
      relatedTarget.closest('.search-container') ||
      relatedTarget.closest('.search-bar')
    )) {
      return; // Keep dropdown open
    }
    
    // Delay closing to allow click events on dropdown items
    setTimeout(() => {
      // Check if focus moved to dropdown or search container
      const activeElement = document.activeElement;
      if (!activeElement || (
        !activeElement.closest('.search-dropdown') && 
        !activeElement.closest('.search-container') &&
        !activeElement.closest('.search-bar')
      )) {
        setIsSearchOpen(false);
        if (!searchQuery) {
          setShouldRemoveCommunityFilter(false);
          setShouldRemoveUserFilter(false);
        }
      }
    }, 150);
  };

  const handleCommunityFilterRemove = (shouldNavigate = true) => {
    setShouldRemoveCommunityFilter(false);
    setSearchQuery('');
    // Only navigate to home if explicitly requested (e.g., clicking X button)
    if (shouldNavigate && !isSearchOpen) {
      navigate('/');
    }
  };

  const handleUserFilterRemove = (shouldNavigate = true) => {
    setShouldRemoveUserFilter(false);
    setSearchQuery('');
    // Only navigate to home if explicitly requested (e.g., clicking X button)
    if (shouldNavigate && !isSearchOpen) {
      navigate('/');
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    searchInputRef.current?.focus();
  };

  // Fetch unread notification count
  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 10000); // Poll every 10 seconds
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchUnreadCount = async () => {
    try {
      const response = await notificationsAPI.getUnreadCount();
      setUnreadCount(response.data.count);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const handleChatClick = () => {
    openChat();
  };

  const handleNotificationsClick = () => {
    setIsNotificationsOpen(!isNotificationsOpen);
  };

  return (
    <header className="navigation-bar">
      <div className="nav-container">
            {/* Reddit Logo */}
            <Link to="/" className="reddit-logo-link">
              <img src={RedditLogo} alt="Reddit" className="reddit-logo" />
            </Link>

        {/* Search Bar */}
        <div className="search-container">
          <div className="search-bar">
            <div className="search-icon-wrapper">
              <img src={SnooIcon} alt="Snoo" className="snoo-icon" />
            </div>
            {currentCommunity && !shouldRemoveCommunityFilter && (
              <>
                <div className="community-filter-tag">
                  <div className="community-filter-icon">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="8" fill="#FF4500" />
                      <circle cx="8" cy="6" r="2" fill="white" />
                      <path d="M5 10 Q8 12 11 10" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <span className="community-filter-text">r/{currentCommunity}</span>
                  <button 
                    className="community-filter-remove"
                    onClick={handleCommunityFilterRemove}
                    aria-label="Remove filter"
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M9 3L3 9M3 3l6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </button>
                </div>
              </>
            )}
            {currentUser && !shouldRemoveUserFilter && (
              <>
                <div className="community-filter-tag">
                  <div className="community-filter-icon">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="8" fill="#FFB8C0" />
                      <circle cx="8" cy="6" r="2" fill="#8B4513" />
                      <path d="M5 10 Q8 12 11 10" stroke="#8B4513" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <span className="community-filter-text">u/{currentUser}</span>
                  <button 
                    className="community-filter-remove"
                    onClick={handleUserFilterRemove}
                    aria-label="Remove filter"
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M9 3L3 9M3 3l6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </button>
                </div>
              </>
            )}
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={handleSearchFocus}
              onBlur={handleSearchBlur}
              placeholder="Find anything"
              className="search-input"
            />
            {searchQuery && (
              <button 
                className="search-clear-button"
                onClick={handleClearSearch}
                aria-label="Clear search"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            )}
            <div className="search-divider"></div>
            <button className="ask-button">
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="ask-icon"
              >
                <path
                  d="M8 0C3.58 0 0 3.58 0 8c0 1.54.41 2.98 1.13 4.22L0 16l4.22-1.13C5.46 15.59 6.9 16 8.44 16 12.86 16 16 12.42 16 8S12.42 0 8 0z"
                  fill="#FF4500"
                />
                <circle cx="5.5" cy="8" r="1" fill="white" />
                <circle cx="8" cy="8" r="1" fill="white" />
                <circle cx="10.5" cy="8" r="1" fill="white" />
              </svg>
              <span>Ask</span>
            </button>
          </div>
          <SearchDropdown
            searchQuery={searchQuery}
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            currentCommunity={shouldRemoveCommunityFilter ? null : currentCommunity}
            currentUser={shouldRemoveUserFilter ? null : currentUser}
            onCommunityFilterRemove={handleCommunityFilterRemove}
            onUserFilterRemove={handleUserFilterRemove}
            onSearchClear={() => setSearchQuery('')}
          />
        </div>

        {/* Action Buttons */}
        <div className="nav-actions">
          {user ? (
            <>
              <button 
                className="nav-icon-button" 
                aria-label="Chat"
                onClick={handleChatClick}
              >
                <img src={OpenChatIcon} alt="Chat" className="nav-icon-img" />
              </button>
              <Link to="/create-post" className="nav-icon-button create-button" aria-label="Create">
                <img src={CreateCommunityIcon} alt="Create" className="nav-icon-img" />
                <span>Create</span>
              </Link>
              <div className="nav-notifications-wrapper" ref={notificationsButtonRef}>
                <button 
                  className="nav-icon-button" 
                  aria-label="Notifications"
                  onClick={handleNotificationsClick}
                >
                  <img src={OpenInboxIcon} alt="Notifications" className="nav-icon-img" />
                  {unreadCount > 0 && (
                    <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                  )}
                </button>
                <NotificationsDropdown
                  isOpen={isNotificationsOpen}
                  onClose={() => setIsNotificationsOpen(false)}
                />
              </div>
              <ProfileDropdown 
                user={user} 
                onLogout={logout}
                onToggleDarkMode={toggleDarkMode}
                isDarkMode={isDarkMode}
              />
            </>
          ) : (
            <>
              <button 
                className="get-app-button"
                onClick={() => setIsQRModalOpen(true)}
              >
                <img src={QRIcon} alt="QR Code" className="app-icon" />
                <span>Get App</span>
              </button>
              <Link to="/login" className="login-button">Log In</Link>
            </>
          )}
        </div>
      </div>
      <QRCodeModal 
        isOpen={isQRModalOpen} 
        onClose={() => setIsQRModalOpen(false)} 
      />
    </header>
  );
};

export default NavigationBar;

