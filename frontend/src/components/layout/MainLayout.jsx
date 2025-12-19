import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import NavigationBar from '../navigation/NavigationBar';
import LeftSidebar from '../sidebar/LeftSidebar';
import RightSidebar from '../sidebar/RightSidebar';
import ChatBox from '../chat/ChatBox';
import './MainLayout.css';

const MainLayout = ({ children }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const location = useLocation();
  const isCommunityPage = location.pathname.match(/^\/r\/[^/]+$/) && !location.pathname.includes('/create-post');
  const isCreatePostPage = location.pathname === '/create-post' || location.pathname.match(/^\/r\/[^/]+\/create-post$/);
  const isPostPage = location.pathname.match(/^\/post\/[^/]+$/);
  const isProfilePage = location.pathname.match(/^\/u\/[^/]+$/);
  const isExplorePage = location.pathname === '/explore';

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <div className="main-layout">
      <NavigationBar />
      <div className={`layout-content ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <LeftSidebar isCollapsed={isSidebarCollapsed} onToggleCollapse={handleToggleSidebar} />
        <div className="center-content">
          {isCommunityPage ? (
            <div className="community-layout-wrapper">{children}</div>
          ) : isProfilePage ? (
            <div className="profile-layout-wrapper">{children}</div>
          ) : isExplorePage ? (
            <main className="main-content explore-page-wrapper">{children}</main>
          ) : (
            <>
              <main className="main-content">{children}</main>
              {!isCreatePostPage && !isPostPage && <RightSidebar />}
            </>
          )}
        </div>
      </div>
      <ChatBox />
    </div>
  );
};

export default MainLayout;

