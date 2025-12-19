import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ProfileDropdown.css';
import EditAvatarIcon from '../../assets/images/icons/Edit-Avatar.svg';
import DraftsIcon from '../../assets/images/icons/Drafts.svg';
import AchievementsIcon from '../../assets/images/icons/Achievements.svg';
import EarnIcon from '../../assets/images/icons/Earn.svg';
import PremiumIcon from '../../assets/images/icons/Premium.svg';
import DarkmodeIcon from '../../assets/images/icons/Darkmode.svg';
import LogOutIcon from '../../assets/images/icons/Log-Out.svg';
import AdvertiseOnRedditIcon from '../../assets/images/icons/Advertise-On-Reddit.svg';
import RedditProIcon from '../../assets/images/icons/Reddit-pro-BETA.svg';
import SettingsIcon from '../../assets/images/icons/Settings.svg';

const ProfileDropdown = ({ user, onLogout, onToggleDarkMode, isDarkMode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleLogout = () => {
    onLogout();
    setIsOpen(false);
    navigate('/');
  };

  const username = user?.username || 'User';
  const email = user?.email || '';

  return (
    <div className="profile-dropdown-container" ref={dropdownRef}>
      <button 
        className="profile-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Profile menu"
      >
        <div className="profile-avatar">
          {user?.avatar?.url ? (
            <img src={user.avatar.url} alt={user.username} className="profile-avatar-img" />
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="10" fill="#FFB8C0"/>
              <circle cx="10" cy="7.5" r="2.5" fill="#8B4513"/>
              <path d="M5 12.5 Q10 15 15 12.5" stroke="#8B4513" strokeWidth="1.25" fill="none" strokeLinecap="round"/>
            </svg>
          )}
          <div className="online-indicator"></div>
        </div>
      </button>

      {isOpen && (
        <div className="profile-dropdown">
          <div 
            className="profile-header clickable"
            onClick={() => {
              navigate(`/u/${username}`);
              setIsOpen(false);
            }}
            style={{ cursor: 'pointer' }}
          >
            <div className="profile-header-avatar">
              {user?.avatar?.url ? (
                <img src={user.avatar.url} alt={user.username} className="profile-header-avatar-img" />
              ) : (
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                  <circle cx="20" cy="20" r="20" fill="#FFB8C0"/>
                  <circle cx="20" cy="15" r="5" fill="#8B4513"/>
                  <path d="M10 25 Q20 32 30 25" stroke="#8B4513" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
                </svg>
              )}
              <div className="online-indicator-large"></div>
            </div>
            <div className="profile-header-info">
              <div className="profile-header-title">View Profile</div>
              <div className="profile-header-username">u/{username}</div>
            </div>
          </div>

          <div className="dropdown-divider"></div>

          <div className="dropdown-section">
            <button className="dropdown-item">
              <img src={EditAvatarIcon} alt="Edit Avatar" className="dropdown-icon" />
              <span>Edit Avatar</span>
            </button>
            <button className="dropdown-item">
              <img src={DraftsIcon} alt="Drafts" className="dropdown-icon" />
              <span>Drafts</span>
            </button>
            <button className="dropdown-item">
              <img src={AchievementsIcon} alt="Achievements" className="dropdown-icon" />
              <div className="dropdown-item-content">
                <span>Achievements</span>
                <span className="dropdown-item-subtitle">5 unlocked</span>
              </div>
            </button>
            <button className="dropdown-item">
              <img src={EarnIcon} alt="Earn" className="dropdown-icon" />
              <div className="dropdown-item-content">
                <span>Earn</span>
                <span className="dropdown-item-subtitle">Earn cash on Reddit</span>
              </div>
            </button>
            <button className="dropdown-item">
              <img src={PremiumIcon} alt="Premium" className="dropdown-icon" />
              <span>Premium</span>
            </button>
            <button className="dropdown-item" onClick={onToggleDarkMode}>
              <img src={DarkmodeIcon} alt="Dark Mode" className="dropdown-icon" />
              <div className="dropdown-item-content horizontal">
                <span>Dark Mode</span>
                <div className={`dark-mode-toggle ${isDarkMode ? 'active' : ''}`}>
                  <div className="toggle-slider"></div>
                </div>
              </div>
            </button>
            <button className="dropdown-item logout-item" onClick={handleLogout}>
              <img src={LogOutIcon} alt="Log Out" className="dropdown-icon" />
              <span>Log Out</span>
            </button>
          </div>

          <div className="dropdown-divider"></div>

          <div className="dropdown-section">
            <button className="dropdown-item">
              <img src={AdvertiseOnRedditIcon} alt="Advertise on Reddit" className="dropdown-icon" />
              <span>Advertise on Reddit</span>
            </button>
            <button className="dropdown-item">
              <img src={RedditProIcon} alt="Try Reddit Pro" className="dropdown-icon" />
              <div className="dropdown-item-content horizontal">
                <span>Try Reddit Pro</span>
                <span className="beta-badge">BETA</span>
              </div>
            </button>
            <button className="dropdown-item">
              <img src={SettingsIcon} alt="Settings" className="dropdown-icon" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;

