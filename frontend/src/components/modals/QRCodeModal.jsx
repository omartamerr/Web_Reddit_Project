import React from 'react';
import './QRCodeModal.css';
import QRCodeImage from '../../assets/images/logos/AppQrCode.png';

const QRCodeModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="qr-modal-overlay" onClick={onClose}>
      <div className="qr-modal" onClick={(e) => e.stopPropagation()}>
        <button className="qr-close-button" onClick={onClose} aria-label="Close">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>

        <div className="qr-modal-content">
          <h2 className="qr-title">Get the Reddit app</h2>
          <p className="qr-instruction">Scan this QR code to download the app now</p>
          
          <div className="qr-code-container">
            <img src={QRCodeImage} alt="QR Code" className="qr-code-image" />
          </div>

          <p className="qr-alternative">Or check it out in the app stores</p>

          <div className="qr-app-stores">
            <a 
              href="https://play.google.com/store/apps/details?id=com.reddit.frontpage" 
              target="_blank" 
              rel="noopener noreferrer"
              className="qr-store-button google-play"
            >
              <svg className="store-icon" width="32" height="32" viewBox="0 0 32 32" fill="none">
                <path d="M4.27 2L17.47 16L4.27 30L2 27.73L13.73 16L2 4.27L4.27 2Z" fill="#000"/>
                <path d="M19.2 16L32.4 2L29.33 0L16 13.33L19.2 16Z" fill="#000"/>
                <path d="M19.2 16L16 18.67L29.33 32L32.4 30L19.2 16Z" fill="#000"/>
                <path d="M4.27 30L17.47 16L4.27 2L2 4.27L13.73 16L2 27.73L4.27 30Z" fill="#000"/>
              </svg>
              <div className="store-button-content">
                <span className="store-button-top">GET IT ON</span>
                <span className="store-button-bottom">Google Play</span>
              </div>
            </a>

            <a 
              href="https://apps.apple.com/app/reddit/id1064216828" 
              target="_blank" 
              rel="noopener noreferrer"
              className="qr-store-button app-store"
            >
              <svg className="store-icon apple-icon" width="32" height="32" viewBox="0 0 32 32" fill="none">
                <path d="M22.73 27.04c-1.31 1.27-2.73 1.17-4.11 0.53-1.45-0.67-2.77-0.64-4.32 0-1.92 0.83-2.93 0.59-4.08-0.53C6.39 24.33 7.35 16.79 12.07 16.53c1.8 0.09 3.05 0.99 4.11 1.07 1.57-0.21 3.08-1.24 4.76-1.08 2.01 0.16 3.53 0.96 4.53 2.28-4.16 2.49-3.17 7.97.74 9.51-.62 1.75-1.75 3.99-2.48 4.09l-.01-.01zm-10.71-19.73c-.2-2.97 2.21-5.43 4.99-5.72.39 3.44-2.79 5.98-4.99 5.72z" fill="#000"/>
              </svg>
              <div className="store-button-content">
                <span className="store-button-top">Download on the</span>
                <span className="store-button-bottom">App Store</span>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRCodeModal;

