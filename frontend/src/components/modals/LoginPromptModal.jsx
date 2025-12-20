import React from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPromptModal.css';

const LoginPromptModal = ({ isOpen, onClose, message = 'You need to be logged in to perform this action.' }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleLogin = () => {
    onClose();
    navigate('/login');
  };

  const handleRegister = () => {
    onClose();
    navigate('/register');
  };

  return (
    <div className="login-prompt-overlay" onClick={onClose}>
      <div className="login-prompt-modal" onClick={(e) => e.stopPropagation()}>
        <div className="login-prompt-header">
          <h2>Login Required</h2>
          <button className="login-prompt-close" onClick={onClose}>×</button>
        </div>
        <div className="login-prompt-content">
          <p>{message}</p>
        </div>
        <div className="login-prompt-actions">
          <button className="login-prompt-button secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="login-prompt-button primary" onClick={handleLogin}>
            Login
          </button>
          <button className="login-prompt-button primary" onClick={handleRegister}>
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPromptModal;

