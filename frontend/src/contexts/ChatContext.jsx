import React, { createContext, useContext, useState, useCallback } from 'react';

const ChatContext = createContext();

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [selectedUsername, setSelectedUsername] = useState(null);

  const openChat = useCallback((userId = null, username = null) => {
    setSelectedUserId(userId);
    setSelectedUsername(username);
    setIsChatOpen(true);
    setIsMinimized(false);
  }, []);

  const closeChat = useCallback(() => {
    setIsChatOpen(false);
    setIsMinimized(false);
    setSelectedUserId(null);
    setSelectedUsername(null);
  }, []);

  const minimizeChat = useCallback(() => {
    setIsMinimized(true);
  }, []);

  const maximizeChat = useCallback(() => {
    setIsMinimized(false);
  }, []);

  return (
    <ChatContext.Provider
      value={{
        isChatOpen,
        isMinimized,
        selectedUserId,
        selectedUsername,
        openChat,
        closeChat,
        minimizeChat,
        maximizeChat,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

