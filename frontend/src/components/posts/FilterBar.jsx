import React from 'react';
import './FilterBar.css';

const FilterBar = () => {
  return (
    <div className="filter-bar">
      <div className="filter-item">
        <span className="filter-text">Best</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" className="filter-chevron">
          <path d="M6 9L1 4h10L6 9z" />
        </svg>
      </div>
      <div className="filter-item">
        <span className="filter-text">Everywhere</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" className="filter-chevron">
          <path d="M6 9L1 4h10L6 9z" />
        </svg>
      </div>
      <div className="filter-item">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" className="filter-icon">
          <path d="M3 2h10v2H3V2zm0 4h10v2H3V6zm0 4h10v2H3v-2zm0 4h10v2H3v-2z" />
        </svg>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" className="filter-chevron">
          <path d="M6 9L1 4h10L6 9z" />
        </svg>
      </div>
      <div className="filter-divider"></div>
    </div>
  );
};

export default FilterBar;

