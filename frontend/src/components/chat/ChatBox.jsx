import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { useAuth } from '../../contexts/AuthContext';
import { messagesAPI, authAPI } from '../../services/api';
import './ChatBox.css';

const ChatBox = () => {
  const { isChatOpen, isMinimized, selectedUserId, selectedUsername, closeChat, minimizeChat, maximizeChat, openChat } = useChat();
  const { user } = useAuth();
  const [view, setView] = useState('conversations'); // 'conversations' or 'chat'
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const messagesEndRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  useEffect(() => {
    if (isChatOpen && !isMinimized) {
      if (selectedUserId) {
        setView('chat');
        fetchConversation(selectedUserId);
      } else {
        setView('conversations');
        fetchConversations();
      }
    }
  }, [isChatOpen, isMinimized, selectedUserId]);

  useEffect(() => {
    if (view === 'chat' && messages.length > 0) {
      scrollToBottom();
    }
  }, [messages, view]);

  // Poll for new messages every 3 seconds (only if no errors)
  const [hasError, setHasError] = useState(false);
  
  useEffect(() => {
    if (!isChatOpen || isMinimized || hasError) return;

    const interval = setInterval(() => {
      if (selectedUserId) {
        fetchConversation(selectedUserId);
      } else {
        fetchConversations();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isChatOpen, isMinimized, selectedUserId, hasError]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    // Don't fetch if already fetching
    if (isFetching) return;
    
    try {
      setIsFetching(true);
      setLoading(true);
      const response = await messagesAPI.getConversations();
      setConversations(response.data || []);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
      setIsFetching(false);
    }
  };

  const fetchConversation = async (userId) => {
    if (!userId) return;
    
    // Validate userId is not a placeholder string
    if (typeof userId === 'string' && (userId === 'other-user-id' || userId.length < 10)) {
      console.error('Invalid user ID:', userId);
      setHasError(true);
      setMessages([]);
      return;
    }
    
    // Don't fetch if already fetching
    if (isFetching) return;
    
    try {
      setIsFetching(true);
      setLoading(true);
      setHasError(false);
      const response = await messagesAPI.getConversation(userId);
      setMessages(response.data || []);
    } catch (error) {
      console.error('Error fetching conversation:', error);
      setMessages([]);
      // Only set error if it's a 400 or 404 (invalid/not found), not for 500s that might be temporary
      if (error.response?.status === 400 || error.response?.status === 404) {
        setHasError(true);
      }
    } finally {
      setLoading(false);
      setIsFetching(false);
    }
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);
    
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const response = await authAPI.searchUsers(query);
        setSearchResults(response.data.filter(u => u._id !== user._id));
      } catch (error) {
        console.error('Error searching users:', error);
      }
    }, 300);
  };

  const handleSelectUser = (userId, username) => {
    // Validate userId before opening chat
    if (typeof userId === 'string' && (userId === 'other-user-id' || userId.length < 10)) {
      alert('Invalid user. Please select a valid user.');
      return;
    }
    
    // Prevent multiple rapid clicks or if already fetching
    if (isFetching || (selectedUserId && selectedUserId.toString() === userId.toString())) {
      return; // Already selected or fetching, don't do anything
    }
    
    setHasError(false);
    setView('chat');
    setMessages([]); // Clear previous messages
    openChat(userId, username);
    setSearchQuery('');
    setSearchResults([]);
    // Fetch conversation will be triggered by useEffect when selectedUserId changes
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUserId || sending) return;

    try {
      setSending(true);
      const response = await messagesAPI.send(selectedUserId, newMessage);
      if (response && response.data) {
        setNewMessage('');
        // Refresh conversation and conversations list
        await fetchConversation(selectedUserId);
        await fetchConversations();
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to send message. Please try again.';
      alert(errorMessage);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (date) => {
    const now = new Date();
    const msgDate = new Date(date);
    const diff = now - msgDate;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return msgDate.toLocaleDateString();
  };

  if (!isChatOpen) return null;

  if (isMinimized) {
    return (
      <div className="chat-box-minimized" onClick={maximizeChat}>
        <div className="chat-minimized-content">
          <span className="chat-minimized-text">Chat</span>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-box">
      <div className="chat-box-header">
        <div className="chat-header-left">
          <h3 className="chat-header-title">
            {view === 'conversations' ? 'Chats' : selectedUsername || 'Chat'}
          </h3>
        </div>
        <div className="chat-header-actions">
          {view === 'chat' && (
            <button 
              className="chat-header-button"
              onClick={() => {
                openChat(null, null);
                setView('conversations');
                fetchConversations();
              }}
              aria-label="Back to conversations"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          )}
          <button 
            className="chat-header-button"
            onClick={minimizeChat}
            aria-label="Minimize chat"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M4 8H12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
          <button 
            className="chat-header-button"
            onClick={closeChat}
            aria-label="Close chat"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </div>

      {view === 'conversations' ? (
        <div className="chat-conversations-view">
          <div className="chat-search-container">
            <input
              type="text"
              placeholder="Search for a user..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="chat-search-input"
            />
            {searchResults.length > 0 && (
              <div className="chat-search-results">
                {searchResults.map((result) => (
                  <div
                    key={result._id}
                    className="chat-search-result-item"
                    onClick={() => handleSelectUser(result._id, result.username)}
                  >
                    <div className="chat-search-avatar">
                      {result.avatar?.url ? (
                        <img src={result.avatar.url} alt={result.username} />
                      ) : (
                        <div className="chat-default-avatar">
                          <span>{result.username?.[0]?.toUpperCase() || 'U'}</span>
                        </div>
                      )}
                    </div>
                    <span className="chat-search-username">u/{result.username}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="chat-conversations-list">
            {loading && (
              <div className="chat-loading">Loading conversations...</div>
            )}
            {!loading && conversations.length === 0 && (
              <div className="chat-empty">No conversations yet. Start a new chat!</div>
            )}
            {!loading && conversations.map((conv) => {
              const partner = conv.user;
              const lastMsg = conv.lastMessage;
              const isCurrentUserSender = lastMsg?.sender?._id?.toString() === user._id?.toString() || 
                                         lastMsg?.sender?._id === user._id;
              
              return (
                <div
                  key={partner._id}
                  className="chat-conversation-item"
                  onClick={() => handleSelectUser(partner._id, partner.username)}
                >
                  <div className="chat-conversation-avatar">
                    {partner.avatar?.url ? (
                      <img src={partner.avatar.url} alt={partner.username} />
                    ) : (
                      <div className="chat-default-avatar">
                        <span>{partner.username?.[0]?.toUpperCase() || 'U'}</span>
                      </div>
                    )}
                  </div>
                  <div className="chat-conversation-info">
                    <div className="chat-conversation-header">
                      <span className="chat-conversation-name">u/{partner.username}</span>
                      {lastMsg && (
                        <span className="chat-conversation-time">
                          {formatTime(lastMsg.createdAt)}
                        </span>
                      )}
                    </div>
                    {lastMsg && (
                      <div className="chat-conversation-preview">
                        <span className={isCurrentUserSender ? 'chat-sent-indicator' : ''}>
                          {isCurrentUserSender ? 'You: ' : ''}
                        </span>
                        {lastMsg.content}
                      </div>
                    )}
                    {conv.unreadCount > 0 && (
                      <div className="chat-unread-badge">{conv.unreadCount}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="chat-messages-view">
          <div className="chat-messages-list">
            {loading && messages.length === 0 && (
              <div className="chat-loading">Loading messages...</div>
            )}
            {!loading && messages.length === 0 && (
              <div className="chat-empty">
                No messages yet. Send a message to start the conversation!
              </div>
            )}
            {messages.map((message) => {
              const isOwnMessage = message.sender._id?.toString() === user._id?.toString() || 
                                   message.sender._id === user._id;
              return (
                <div
                  key={message._id}
                  className={`chat-message ${isOwnMessage ? 'chat-message-own' : 'chat-message-other'}`}
                >
                  {!isOwnMessage && (
                    <div className="chat-message-avatar">
                      {message.sender.avatar?.url ? (
                        <img src={message.sender.avatar.url} alt={message.sender.username} />
                      ) : (
                        <div className="chat-default-avatar small">
                          <span>{message.sender.username?.[0]?.toUpperCase() || 'U'}</span>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="chat-message-content">
                    <div className="chat-message-text">{message.content}</div>
                    <div className="chat-message-time">{formatTime(message.createdAt)}</div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          <form className="chat-input-form" onSubmit={handleSendMessage}>
            <input
              type="text"
              placeholder="Send an invite message to start chatting! 👋"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="chat-input"
              disabled={sending}
            />
            <button
              type="submit"
              className="chat-send-button"
              disabled={!newMessage.trim() || sending}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path
                  d="M18 2L9 11M18 2L12 18L9 11M18 2L2 8L9 11"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ChatBox;

