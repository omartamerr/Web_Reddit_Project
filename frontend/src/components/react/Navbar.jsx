import React, { useState } from "react";
import "../css/Navbar.css";
import redditLogo from "../../assets/images/reddit_logo.png";
import { useAuth } from "../../context/authContext";
import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="container">
        <div className="navbar-left" onClick={() => navigate('/')}>
          <img src={redditLogo} alt="Reddit" className="reddit-icon" />
          <span className="reddit-text">reddit</span>
        </div>

        <div className="navbar-center">
          <div className="search-bar" role="search">
            <img src={redditLogo} alt="reddit" className="search-reddit-icon" />
            <input type="text" className="search-input" placeholder="Find anything" aria-label="Search" />
            <button className="ask-pill" type="button">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                <path d="M12 2C6.48 2 2 5.58 2 10c0 1.92.9 3.7 2.45 5.06L4 20l5.07-1.44C10.3 19.1 11.14 19.4 12 19.4c5.52 0 10-3.58 10-8s-4.48-9.4-10-9.4z" fill="#0079D3"/>
              </svg>
              <span className="ask-text">Ask</span>
            </button>
          </div>
        </div>

        <div className="navbar-right">
          <button className="get-app-btn" type="button">
            <svg className="app-svg" width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <path d="M17 1H7a2 2 0 00-2 2v18a2 2 0 002 2h10a2 2 0 002-2V3a2 2 0 00-2-2zM12 22a1 1 0 110-2 1 1 0 010 2z" fill="#333"/>
            </svg>
            <span>Get App</span>
          </button>

          {!user && (
            <button className="login-btn" onClick={() => navigate('/login')}>Log In</button>
          )}

          {user && (
            <div className="user-section" onClick={() => navigate(`/u/${user.username}`)}>
              <div className="user-avatar">{user.username?.charAt(0).toUpperCase()}</div>
              <span className="user-name">{user.username}</span>
            </div>
          )}

          <div className="menu-wrap">
            <button className="menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-haspopup="true" aria-expanded={menuOpen} aria-label="Open menu">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                <circle cx="5" cy="12" r="1.6" fill="#5f6368"/>
                <circle cx="12" cy="12" r="1.6" fill="#5f6368"/>
                <circle cx="19" cy="12" r="1.6" fill="#5f6368"/>
              </svg>
            </button>

            {menuOpen && (
              <div className="menu-dropdown" role="menu">
                <ul>
                  <li onClick={() => { setMenuOpen(false); navigate('/login'); }}>Log In / Sign Up</li>
                  <li onClick={() => setMenuOpen(false)}>Advertise on Reddit</li>
                  <li onClick={() => setMenuOpen(false)}><strong style={{ color: '#d9534f' }}>Try Reddit Pro</strong> <small style={{ marginLeft: 6, color: '#d9534f' }}>BETA</small></li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}