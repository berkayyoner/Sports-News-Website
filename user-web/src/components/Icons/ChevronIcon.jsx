import React from 'react';

function ChevronIcon({ className = '', color = 'currentColor', direction = 'left' }) {
  // The path below is drawn pointing left by default, so "left" needs no
  // rotation and "right" needs to be flipped - this was previously inverted,
  // making the prev/next slider arrows point the wrong way.
  const rotation = direction === 'right' ? 180 : 0;
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

export default ChevronIcon;
