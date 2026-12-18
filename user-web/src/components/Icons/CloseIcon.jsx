import React from 'react';

/**
 * A plain close/"X" glyph - distinct from the Icons/XIcon.js in this same folder,
 * which is actually the X (formerly Twitter) social platform logo and not suitable
 * for a delete/close button.
 */
function CloseIcon({ className = '', color = 'currentColor' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export default CloseIcon;
