import React, { useState, useRef, useEffect } from 'react';
import './ReactButton.css';

const ReactButton = ({ onReact }) => {
  const [showPicker, setShowPicker] = useState(false);
  const pickerRef = useRef(null);

  const commonEmojis = [
    { emoji: '👍', name: 'Upvote' },
    { emoji: '❤️', name: 'Love' },
    { emoji: '😂', name: 'Laugh' },
    { emoji: '😮', name: 'Wow' },
    { emoji: '😢', name: 'Sad' },
    { emoji: '😡', name: 'Angry' },
    { emoji: '🎉', name: 'Celebrate' },
    { emoji: '🔥', name: 'Fire' },
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        setShowPicker(false);
      }
    };

    if (showPicker) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showPicker]);

  const handleEmojiClick = (emoji) => {
    if (onReact) {
      onReact(emoji);
    }
    setShowPicker(false);
  };

  return (
    <div className="react-button-wrapper" ref={pickerRef}>
      <button
        type="button"
        className="action-button react-button circular"
        onClick={(e) => {
          e.stopPropagation();
          setShowPicker(!showPicker);
        }}
        aria-label="React"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d="M8 0L6 4H2l3 2-1 4 4-3 4 3-1-4 3-2H10L8 0z" />
        </svg>
      </button>
      {showPicker && (
        <div className="emoji-picker">
          {commonEmojis.map((item, index) => (
            <button
              key={index}
              type="button"
              className="emoji-option"
              onClick={(e) => {
                e.stopPropagation();
                handleEmojiClick(item.emoji);
              }}
              title={item.name}
            >
              {item.emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReactButton;

