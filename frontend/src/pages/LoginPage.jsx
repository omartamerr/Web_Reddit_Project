import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import RedditLogo from '../assets/images/logos/Written-logo.svg';
import './LoginPage.css';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const { email, password } = formData;

  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
    setError(''); // Clear error when user types
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await authAPI.login(formData);
      
      if (response.data) {
        login(response.data); // Use AuthContext login
        navigate('/'); // Redirect to Home Page
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // Placeholder for Google OAuth - can be implemented later
    alert('Google login will be implemented soon');
  };

  const isFormValid = email && password;

  return (
    <div className="auth-page">
      <div className="auth-modal">
        <button className="close-button" onClick={() => navigate('/')} aria-label="Close">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>

        <div className="auth-content">
          {/* Reddit Logo */}
          <div className="auth-logo">
            <img src={RedditLogo} alt="Reddit" />
          </div>

          <h1 className="auth-title">Log In</h1>

          <p className="auth-agreement">
            By continuing, you agree to our{' '}
            <a href="/user-agreement" className="auth-link">User Agreement</a>
            {' '}and acknowledge that you understand the{' '}
            <a href="/privacy" className="auth-link">Privacy Policy</a>.
          </p>

          {/* Google Login Button */}
          <button 
            type="button" 
            className="auth-button google-button"
            onClick={handleGoogleLogin}
          >
            <svg className="google-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M19.6 10.227c0-.709-.064-1.39-.182-2.045H10v3.868h5.382a4.6 4.6 0 01-1.996 3.018v2.51h3.232c1.891-1.742 2.982-4.305 2.982-7.35z" fill="#4285F4"/>
              <path d="M10 20c2.7 0 4.964-.895 6.618-2.423l-3.232-2.509c-.895.6-2.04.955-3.386.955-2.605 0-4.81-1.76-5.595-4.123H1.064v2.59A9.996 9.996 0 0010 20z" fill="#34A853"/>
              <path d="M4.405 11.9c-.2-.6-.314-1.24-.314-1.9 0-.66.114-1.3.314-1.9V5.51H1.064A9.996 9.996 0 000 10c0 1.614.386 3.14 1.064 4.49l3.34-2.59z" fill="#FBBC05"/>
              <path d="M10 3.977c1.468 0 2.786.505 3.823 1.496l2.868-2.868C14.959.99 12.695 0 10 0 6.09 0 2.71 2.24 1.064 5.51l3.34 2.59C5.19 5.736 7.395 3.977 10 3.977z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          {/* Divider */}
          <div className="auth-divider">
            <span className="divider-line"></span>
            <span className="divider-text">OR</span>
            <span className="divider-line"></span>
          </div>

          {/* Error Message */}
          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={onSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email or username <span className="required">*</span>
              </label>
              <input
                type="text"
                id="email"
                name="email"
                value={email}
                placeholder="Email or username"
                onChange={onChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password <span className="required">*</span>
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={password}
                placeholder="Password"
                onChange={onChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-options">
              <Link to="/forgot-password" className="auth-link forgot-link">
                Forgot password?
              </Link>
            </div>

            <button 
              type="submit" 
              className={`auth-button submit-button ${!isFormValid ? 'disabled' : ''}`}
              disabled={!isFormValid || loading}
            >
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </form>

          {/* Sign Up Link */}
          <p className="auth-switch">
            New to Reddit?{' '}
            <Link to="/register" className="auth-link">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
