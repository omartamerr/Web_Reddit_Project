import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { communitiesAPI } from '../../services/api';
import './LeftSidebar.css';
import ThreeLinesIcon from '../../assets/images/icons/three_lines.svg';
import ResourcesArrowIcon from '../../assets/images/icons/Resources-dropdown-arrow.svg';
import StartCommunityIcon from '../../assets/images/icons/Start-Community.svg';
import ManageCommunitiesIcon from '../../assets/images/icons/Manage-Communities.svg';
import AboutRedditIcon from '../../assets/images/icons/About-Reddit.svg';
import AdvertiseIcon from '../../assets/images/icons/Advertise.svg';
import DeveloperPlatformIcon from '../../assets/images/icons/Developer-Platform.svg';
import RedditProIcon from '../../assets/images/icons/Reddit-pro-BETA.svg';
import HelpIcon from '../../assets/images/icons/Help.svg';
import BlogIcon from '../../assets/images/icons/Blog.svg';
import CareersIcon from '../../assets/images/icons/Careers.svg';
import PressIcon from '../../assets/images/icons/Press.svg';
import CommunitiesIcon from '../../assets/images/icons/Communities.svg';
import BestOfRedditIcon from '../../assets/images/icons/Best-of-reddit.svg';
import OpenedBookIcon from '../../assets/images/icons/Opened-Book.svg';
import AccessibilityIcon from '../../assets/images/icons/Accessibility.svg';

const LeftSidebar = ({ isCollapsed, onToggleCollapse }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isResourcesExpanded, setIsResourcesExpanded] = useState(true);
  const [isManageCommunitiesExpanded, setIsManageCommunitiesExpanded] = useState(false);
  const [userCommunities, setUserCommunities] = useState([]);
  const [loadingCommunities, setLoadingCommunities] = useState(false);

  // Determine active route
  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/' || location.pathname === '';
    }
    return location.pathname.startsWith(path);
  };

  useEffect(() => {
    if (user && user._id) {
      fetchUserCommunities();
    } else {
      setUserCommunities([]);
    }
  }, [user]);

  const fetchUserCommunities = async () => {
    try {
      setLoadingCommunities(true);
      const response = await communitiesAPI.getAll();
      const allCommunities = response.data || [];
      
      // Filter to only communities where user is the creator
      const userId = user._id.toString();
      const createdCommunities = allCommunities.filter(community => {
        if (!community.creator) return false;
        const creatorId = typeof community.creator === 'object' 
          ? community.creator._id?.toString() 
          : community.creator.toString();
        return creatorId === userId;
      });
      
      setUserCommunities(createdCommunities);
    } catch (error) {
      console.error('Error fetching user communities:', error);
      setUserCommunities([]);
    } finally {
      setLoadingCommunities(false);
    }
  };

  const handleCommunityClick = (communityName) => {
    navigate(`/r/${communityName}`);
  };

  return (
    <>
      <aside className={`left-sidebar ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-toggle-wrapper">
          <div className="toggle-line"></div>
          <button className="sidebar-toggle" onClick={onToggleCollapse} aria-label="Toggle sidebar">
            <img src={ThreeLinesIcon} alt="Toggle menu" className="toggle-icon" />
          </button>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-section top-nav-section">
            <a href="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 2L3 7v11h4v-6h6v6h4V7l-7-5z" />
              </svg>
              <span>Home</span>
            </a>
            <a href="/popular" className={`nav-link ${isActive('/popular') ? 'active' : ''}`}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 2L12 8h6l-5 4 2 6-5-4-5 4 2-6-5-4h6l2-6z" />
              </svg>
              <span>Popular</span>
            </a>
            <a href="/explore" className={`nav-link ${isActive('/explore') ? 'active' : ''}`}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 2C5.58 2 2 5.58 2 10s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6zm0-11L7 10l3 5 3-5-3-5z" />
              </svg>
              <span>Explore</span>
            </a>
            {user && (
              <a href="/create-community" className={`nav-link ${isActive('/create-community') ? 'active' : ''}`}>
                <img src={StartCommunityIcon} alt="Start a community" className="nav-icon" />
                <span>Start a community</span>
              </a>
            )}
          </div>

          <div className="section-divider"></div>

          {user && (
            <>
              <div className="nav-section">
                <button 
                  className="section-title-button" 
                  onClick={() => setIsManageCommunitiesExpanded(!isManageCommunitiesExpanded)}
                >
                  <span>Manage Communities</span>
                  <img 
                    src={ResourcesArrowIcon} 
                    alt="Toggle Manage Communities" 
                    className={`dropdown-arrow ${isManageCommunitiesExpanded ? 'expanded' : ''}`}
                  />
                </button>
                {isManageCommunitiesExpanded && (
                  <div className="resources-content">
                    {loadingCommunities ? (
                      <div style={{ padding: '8px 0', fontSize: '14px', color: 'var(--reddit-text-secondary)' }}>
                        Loading...
                      </div>
                    ) : userCommunities.length === 0 ? (
                      <div style={{ padding: '8px 0', fontSize: '14px', color: 'var(--reddit-text-secondary)' }}>
                        No communities created yet
                      </div>
                    ) : (
                      userCommunities.map((community) => (
                        <div
                          key={community._id}
                          className="nav-link community-item-link"
                          onClick={() => handleCommunityClick(community.name)}
                          style={{ cursor: 'pointer' }}
                        >
                          <div className="community-avatar">
                            {community.icon?.url ? (
                              <img src={community.icon.url} alt={community.name} />
                            ) : (
                              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <circle cx="10" cy="10" r="10" fill="#FF4500" />
                                <circle cx="10" cy="7" r="3" fill="white" />
                                <path
                                  d="M5 13 Q10 16 15 13"
                                  stroke="white"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  fill="none"
                                />
                              </svg>
                            )}
                          </div>
                          <span>r/{community.name}</span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className="section-divider"></div>
            </>
          )}

          <div className="nav-section">
            <button 
              className="section-title-button" 
              onClick={() => setIsResourcesExpanded(!isResourcesExpanded)}
            >
              <span>Resources</span>
              <img 
                src={ResourcesArrowIcon} 
                alt="Toggle Resources" 
                className={`dropdown-arrow ${isResourcesExpanded ? 'expanded' : ''}`}
              />
            </button>
            {isResourcesExpanded && (
              <div className="resources-content">
                <div className="nav-link" style={{ cursor: 'default' }}>
                  <img src={AboutRedditIcon} alt="About Reddit" className="nav-icon" />
                  <span>About Reddit</span>
                </div>
                <div className="nav-link" style={{ cursor: 'default' }}>
                  <img src={AdvertiseIcon} alt="Advertise" className="nav-icon" />
                  <span>Advertise</span>
                </div>
                <div className="nav-link" style={{ cursor: 'default' }}>
                  <img src={DeveloperPlatformIcon} alt="Developer Platform" className="nav-icon" />
                  <span>Developer Platform</span>
                </div>
                <div className="nav-link" style={{ cursor: 'default' }}>
                  <img src={RedditProIcon} alt="Reddit Pro" className="nav-icon" />
                  <span>Reddit Pro BETA</span>
                </div>
                <div className="nav-link" style={{ cursor: 'default' }}>
                  <img src={HelpIcon} alt="Help" className="nav-icon" />
                  <span>Help</span>
                </div>
                <div className="nav-link" style={{ cursor: 'default' }}>
                  <img src={BlogIcon} alt="Blog" className="nav-icon" />
                  <span>Blog</span>
                </div>
                <div className="nav-link" style={{ cursor: 'default' }}>
                  <img src={CareersIcon} alt="Careers" className="nav-icon" />
                  <span>Careers</span>
                </div>
                <div className="nav-link" style={{ cursor: 'default' }}>
                  <img src={PressIcon} alt="Press" className="nav-icon" />
                  <span>Press</span>
                </div>
              </div>
            )}
          </div>

          {isResourcesExpanded && (
            <>
              <div className="section-divider"></div>

              <div className="nav-section">
                <div className="nav-link" style={{ cursor: 'default' }}>
                  <img src={CommunitiesIcon} alt="Communities" className="nav-icon" />
                  <span>Communities</span>
                </div>
                <div className="nav-link" style={{ cursor: 'default' }}>
                  <img src={BestOfRedditIcon} alt="Best of Reddit" className="nav-icon" />
                  <span>Best of Reddit</span>
                </div>
              </div>

              <div className="section-divider"></div>

              <div className="nav-section">
                <div className="nav-link" style={{ cursor: 'default' }}>
                  <img src={OpenedBookIcon} alt="Reddit Rules" className="nav-icon" />
                  <span>Reddit Rules</span>
                </div>
                <div className="nav-link" style={{ cursor: 'default' }}>
                  <img src={OpenedBookIcon} alt="Privacy Policy" className="nav-icon" />
                  <span>Privacy Policy</span>
                </div>
                <div className="nav-link" style={{ cursor: 'default' }}>
                  <img src={OpenedBookIcon} alt="User Agreement" className="nav-icon" />
                  <span>User Agreement</span>
                </div>
                <div className="nav-link" style={{ cursor: 'default' }}>
                  <img src={AccessibilityIcon} alt="Accessibility" className="nav-icon" />
                  <span>Accessibility</span>
                </div>
              </div>
            </>
          )}
        </nav>
      </aside>
    </>
  );
};

export default LeftSidebar;

