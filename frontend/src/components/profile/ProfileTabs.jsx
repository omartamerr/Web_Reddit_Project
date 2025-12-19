import React from 'react';
import './ProfileTabs.css';

const ProfileTabs = ({ activeTab, onTabChange, isOwnProfile }) => {
  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'posts', label: 'Posts' },
    { id: 'comments', label: 'Comments' },
    { id: 'upvoted', label: 'Upvoted' },
    { id: 'downvoted', label: 'Downvoted' },
  ];

  return (
    <div className="profile-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`profile-tab ${activeTab === tab.id ? 'active' : ''}`}
          onClick={() => onTabChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default ProfileTabs;

