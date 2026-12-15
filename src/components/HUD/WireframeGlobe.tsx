export function WireframeGlobe({
  size = 94,
  color = '#39ff14',
  secondaryColor = '#00e5ff',
}: {
  size?: number;
  color?: string;
  secondaryColor?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <circle cx="50" cy="50" r="40" stroke={color} strokeWidth="1.2" strokeOpacity="0.85" />
      <circle cx="50" cy="50" r="46" stroke={secondaryColor} strokeWidth="0.9" strokeDasharray="6 4" className="anim-spin-slow" style={{ transformOrigin: '50px 50px' }} />
      {/* Latitude arcs */}
      <ellipse cx="50" cy="50" rx="40" ry="13" stroke={color} strokeWidth="0.8" strokeOpacity="0.65" />
      <ellipse cx="50" cy="50" rx="34" ry="26" stroke={color} strokeWidth="0.7" strokeOpacity="0.45" />
      {/* Longitude arcs */}
      <ellipse cx="50" cy="50" rx="14" ry="40" stroke={color} strokeWidth="0.85" strokeOpacity="0.7" />
      <ellipse cx="50" cy="50" rx="28" ry="40" stroke={color} strokeWidth="0.7" strokeOpacity="0.45" />
      <line x1="10" y1="50" x2="90" y2="50" stroke={secondaryColor} strokeWidth="0.8" strokeOpacity="0.55" />
      <line x1="50" y1="10" x2="50" y2="90" stroke={secondaryColor} strokeWidth="0.8" strokeOpacity="0.55" />
    </svg>
  );
}
