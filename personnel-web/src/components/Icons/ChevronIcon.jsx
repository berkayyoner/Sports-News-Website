
function ChevronIcon({ className = '', color = 'currentColor', direction = 'left' }) {
  // direction can be 'left' or 'right'. Both branches use an explicit
  // angle (not "none") so the two states are the same CSS value shape,
  // letting a `transition: transform` on the caller's className actually
  // interpolate between them instead of snapping - "rotate(180)" without
  // a unit is invalid CSS and was silently dropped before this fix.
  const rotation = direction === 'right' ? 'rotate(180deg)' : 'rotate(0deg)';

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
      style={{ transform: rotation }}
    >
      <polyline points="15 18 9 12 15 6"></polyline>
    </svg>
  );
}

export default ChevronIcon;
