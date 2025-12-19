import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChat } from '../../contexts/ChatContext';
import { notificationsAPI, communitiesAPI } from '../../services/api';
import './NotificationsDropdown.css';

const NotificationsDropdown = ({ isOpen, onClose }) => {
  const { openChat } = useChat();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications(true);
      fetchUnreadCount();
    }
  }, [isOpen]);

  // Poll for new notifications every 10 seconds (only unread count, not full list)
  useEffect(() => {
    if (!isOpen) return;

    const interval = setInterval(() => {
      fetchUnreadCount();
      // Refresh notifications list silently (without showing loading)
      fetchNotifications(false);
    }, 10000);

    return () => clearInterval(interval);
  }, [isOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  const fetchNotifications = async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      }
      const response = await notificationsAPI.getAll();
      setNotifications(response.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await notificationsAPI.getUnreadCount();
      setUnreadCount(response.data.count);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const handleNotificationClick = async (notification) => {
    // Mark as read
    try {
      await notificationsAPI.markAsRead(notification._id);
      
      if (notification.type === 'message' && notification.fromUser) {
        // Open chat with the user
        openChat(notification.fromUser._id, notification.fromUser.username);
        onClose();
      } else if (notification.type === 'comment' && notification.post) {
        // Navigate to post
        navigate(`/post/${notification.post._id || notification.post}`);
        onClose();
      } else if (notification.type === 'upvote' && notification.post) {
        // Navigate to post
        navigate(`/post/${notification.post._id || notification.post}`);
        onClose();
      } else if (notification.type === 'downvote' && notification.post) {
        // Navigate to post
        navigate(`/post/${notification.post._id || notification.post}`);
        onClose();
      } else if (notification.type === 'post' && notification.post) {
        // Navigate to post
        navigate(`/post/${notification.post._id || notification.post}`);
        onClose();
      } else if (notification.type === 'post_approved' && notification.community) {
        // Navigate to community
        navigate(`/r/${notification.community.name}`);
        onClose();
      } else if (notification.type === 'post_declined' && notification.community) {
        // Navigate to community
        navigate(`/r/${notification.community.name}`);
        onClose();
      }
      
      // Refresh notifications
      await fetchNotifications(false);
      await fetchUnreadCount();
    } catch (error) {
      console.error('Error handling notification:', error);
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Are you sure you want to clear all notifications?')) {
      return;
    }
    
    try {
      await notificationsAPI.clearAll();
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error('Error clearing notifications:', error);
      alert('Failed to clear notifications');
    }
  };

  const formatTime = (date) => {
    const now = new Date();
    const notifDate = new Date(date);
    const diff = now - notifDate;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return notifDate.toLocaleDateString();
  };

  const handleApprovePostRequest = async (e, notification) => {
    e.stopPropagation();
    try {
      if (notification.community && notification.fromUser) {
        await communitiesAPI.approvePostRequest(notification.community.name, notification.fromUser._id);
        await fetchNotifications(false);
        await fetchUnreadCount();
      }
    } catch (error) {
      console.error('Error approving post request:', error);
      alert(error.response?.data?.message || 'Failed to approve post request');
    }
  };

  const handleDeclinePostRequest = async (e, notification) => {
    e.stopPropagation();
    try {
      if (notification.community && notification.fromUser) {
        await communitiesAPI.declinePostRequest(notification.community.name, notification.fromUser._id);
        await fetchNotifications(false);
        await fetchUnreadCount();
      }
    } catch (error) {
      console.error('Error declining post request:', error);
      alert(error.response?.data?.message || 'Failed to decline post request');
    }
  };

  const getNotificationText = (notification) => {
    const username = notification.fromUser?.username || 'Someone';
    const communityName = notification.community?.name || 'community';
    const postTitle = notification.post?.title || 'your post';
    switch (notification.type) {
      case 'message':
        return `${username} sent you a message`;
      case 'comment':
        return `${username} commented on your post`;
      case 'upvote':
        return `${username} upvoted your post`;
      case 'downvote':
        return `${username} downvoted your post`;
      case 'follow':
        return `${username} followed you`;
      case 'post_request':
        return `${username} requested to post in r/${communityName}`;
      case 'post_approved':
        return `Your post request for r/${communityName} was approved`;
      case 'post_declined':
        return `Your post request for r/${communityName} was declined`;
      case 'post':
        return `${username} posted in r/${communityName}`;
      default:
        return 'New notification';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="notifications-dropdown" ref={dropdownRef}>
      <div className="notifications-header">
        <h3 className="notifications-title">Notifications</h3>
        {notifications.length > 0 && (
          <div className="notifications-header-actions">
            <button
              className="notifications-mark-all-read"
              onClick={async () => {
              try {
                await notificationsAPI.markAllAsRead();
                await fetchNotifications(false);
                await fetchUnreadCount();
              } catch (error) {
                console.error('Error marking all as read:', error);
              }
              }}
            >
              Mark all as read
            </button>
            <button
              className="notifications-clear-all"
              onClick={handleClearAll}
            >
              Clear all
            </button>
          </div>
        )}
      </div>
      <div className="notifications-list">
        {loading && (
          <div className="notifications-loading">Loading notifications...</div>
        )}
        {!loading && notifications.length === 0 && (
          <div className="notifications-empty">No notifications</div>
        )}
        {!loading && notifications.map((notification) => (
          <div
            key={notification._id}
            className={`notification-item ${!notification.read ? 'notification-unread' : ''}`}
            onClick={() => {
              if (notification.type === 'post_request') {
                // Don't navigate for post requests, buttons handle it
                return;
              }
              handleNotificationClick(notification);
            }}
          >
            <div className="notification-avatar">
              {notification.fromUser?.avatar?.url ? (
                <img src={notification.fromUser.avatar.url} alt={notification.fromUser.username} />
              ) : (
                <div className="notification-default-avatar">
                  <span>{notification.fromUser?.username?.[0]?.toUpperCase() || 'U'}</span>
                </div>
              )}
            </div>
            <div className="notification-content">
              <div className="notification-text">{getNotificationText(notification)}</div>
              <div className="notification-time">{formatTime(notification.createdAt)}</div>
              {notification.type === 'post_request' && !notification.read && (
                <div className="notification-actions">
                  <button
                    className="notification-approve-btn"
                    onClick={(e) => handleApprovePostRequest(e, notification)}
                  >
                    Approve
                  </button>
                  <button
                    className="notification-decline-btn"
                    onClick={(e) => handleDeclinePostRequest(e, notification)}
                  >
                    Decline
                  </button>
                </div>
              )}
            </div>
            {!notification.read && <div className="notification-dot"></div>}
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotificationsDropdown;

