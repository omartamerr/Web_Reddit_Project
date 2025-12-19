import React from 'react';

/**
 * Icon component for displaying SVG icons
 * Usage: <Icon name="snoo" className="custom-class" />
 */
const Icon = ({ name, className = '', width = 20, height = 20, ...props }) => {
  // You can import SVG files directly or use inline SVGs
  // For now, this is a placeholder structure
  
  const icons = {
    // Add your icon mappings here
    // Example: snoo: <SnooIcon />
  };

  const IconComponent = icons[name];
  
  if (!IconComponent) {
    console.warn(`Icon "${name}" not found`);
    return null;
  }

  return (
    <span className={`icon icon-${name} ${className}`} style={{ width, height, display: 'inline-block' }} {...props}>
      {IconComponent}
    </span>
  );
};

export default Icon;

