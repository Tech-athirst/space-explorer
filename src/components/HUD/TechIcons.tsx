import type { CSSProperties } from 'react';
import type { CelestialType, SubsystemId } from '../../types/game';

interface IconProps {
  size?: number;
  className?: string;
  style?: CSSProperties;
}

export function LogicGateIcon({ size = 22, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} style={style}>
      <path d="M2 9H8M2 19H8M21 14H26" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M8 5H14C18.5 5 21 9 21 14C21 19 18.5 23 14 23H8V5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <circle cx="14" cy="14" r="2" fill="currentColor" />
    </svg>
  );
}

export function PowerCoreIcon({ size = 22, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} style={style}>
      <polygon
        points="14,2 24,8 24,20 14,26 4,20 4,8"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path d="M15.5 7L10 15H14.5L12.5 21L18.5 13H14L15.5 7Z" fill="currentColor" />
    </svg>
  );
}

export function RadarTargetIcon({ size = 22, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} style={style}>
      <circle cx="14" cy="14" r="10" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 2" />
      <circle cx="14" cy="14" r="5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M14 2V7M14 21V26M2 14H7M21 14H26" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="14" cy="14" r="1.8" fill="currentColor" />
    </svg>
  );
}

export function CommsDishIcon({ size = 22, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} style={style}>
      <path d="M6 20C6 13.5 11.5 8 18 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M10 20C10 15.5 13.5 12 18 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M5 24H17L11 18L5 24Z" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.16" />
      <circle cx="20" cy="6" r="2" fill="currentColor" />
      <path d="M16 14L20 6" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function EngineThrusterIcon({ size = 22, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} style={style}>
      <path
        d="M14 3L20 11V18H8V11L14 3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M8 15L4 19V22H8M20 15L24 19V22H20" stroke="currentColor" strokeWidth="1.5" />
      <path d="M11 21L14 26L17 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function WarningTriangleIcon({ size = 20, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" className={className} style={style}>
      <path
        d="M13 3L24 22H2L13 3Z"
        stroke="currentColor"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M13 10V15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="13" cy="18.8" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function SubsystemVectorIcon({ id, size = 22 }: { id: SubsystemId; size?: number }) {
  switch (id) {
    case 'power':
      return <PowerCoreIcon size={size} />;
    case 'navigation':
      return <RadarTargetIcon size={size} />;
    case 'comms':
      return <CommsDishIcon size={size} />;
    case 'engine':
      return <EngineThrusterIcon size={size} />;
    default:
      return <LogicGateIcon size={size} />;
  }
}

export function CelestialVectorIcon({ type, size = 24 }: { type: CelestialType; size?: number }) {
  if (type === 'station') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
        <polygon points="14,3 22,9 22,19 14,25 6,19 6,9" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.15" />
        <path d="M2 14H26M14 2V26" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" />
        <circle cx="14" cy="14" r="3" fill="currentColor" />
      </svg>
    );
  }
  if (type === 'asteroid') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
        <polygon
          points="8,5 18,4 24,11 21,21 12,24 5,18 4,10"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <circle cx="11" cy="11" r="2" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="17" cy="16" r="1.5" fill="currentColor" />
      </svg>
    );
  }
  if (type === 'anomaly') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
        <circle cx="14" cy="14" r="9" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 3" />
        <path d="M14 2L16.5 11.5L26 14L16.5 16.5L14 26L11.5 16.5L2 14L11.5 11.5Z" stroke="currentColor" strokeWidth="1.4" fill="currentColor" fillOpacity="0.2" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="8.5" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.15" />
      <ellipse cx="14" cy="14" rx="13" ry="4" transform="rotate(-22 14 14)" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Detailed tactical SVG spacecraft illustration inspired by the bottom panel of the reference image.
 */
export function SpaceshipSchematic({
  className,
  showExhaust = true,
}: {
  className?: string;
  showExhaust?: boolean;
}) {
  return (
    <svg viewBox="0 0 520 260" fill="none" className={className} aria-label="USSV Logic-09 Spacecraft Schematic">
      <defs>
        <linearGradient id="hullTop" x1="60" y1="60" x2="460" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1b2d36" />
          <stop offset="45%" stopColor="#2e4a52" />
          <stop offset="100%" stopColor="#122128" />
        </linearGradient>
        <linearGradient id="hullArmor" x1="80" y1="90" x2="420" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#23373d" />
          <stop offset="55%" stopColor="#3c585e" />
          <stop offset="100%" stopColor="#16262c" />
        </linearGradient>
        <linearGradient id="canopyGlow" x1="290" y1="88" x2="385" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5cf2ff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0094a8" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="thrusterPlume" x1="20" y1="130" x2="108" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00e5ff" stopOpacity="0" />
          <stop offset="65%" stopColor="#00e5ff" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#39ff14" stopOpacity="0.95" />
        </linearGradient>
        <filter id="cyanGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Holographic targeting reticle rings behind ship */}
      <g opacity="0.55">
        <circle cx="265" cy="130" r="110" stroke="#00e5ff" strokeWidth="1" strokeDasharray="8 6" />
        <circle cx="265" cy="130" r="92" stroke="#39ff14" strokeWidth="0.9" strokeDasharray="3 7" opacity="0.65" />
        <path d="M125 130H152M378 130H405M265 12V34M265 226V248" stroke="#00e5ff" strokeWidth="1.2" />
      </g>

      {/* Engine plasma exhaust */}
      {showExhaust && (
        <g filter="url(#cyanGlow)">
          <polygon points="108,118 26,126 108,136" fill="url(#thrusterPlume)" opacity="0.9" />
          <polygon points="116,144 48,150 116,156" fill="url(#thrusterPlume)" opacity="0.78" />
          <polygon points="116,96 52,102 116,108" fill="url(#thrusterPlume)" opacity="0.72" />
        </g>
      )}

      {/* Far wing (upper port side) */}
      <polygon
        points="155,96 225,52 295,62 275,104"
        fill="#16252b"
        stroke="#00e5ff"
        strokeOpacity="0.55"
        strokeWidth="1.4"
      />
      <line x1="205" y1="68" x2="275" y2="78" stroke="#39ff14" strokeWidth="1.2" strokeOpacity="0.6" />

      {/* Main fuselage body */}
      <polygon
        points="102,114 148,86 290,78 418,118 456,134 410,158 265,176 132,164 102,144"
        fill="url(#hullTop)"
        stroke="#5cf2ff"
        strokeWidth="1.8"
      />

      {/* Armored dorsal spine & plating */}
      <polygon
        points="146,108 274,90 364,116 346,142 246,154 140,142"
        fill="url(#hullArmor)"
        stroke="#00e5ff"
        strokeOpacity="0.72"
        strokeWidth="1.3"
      />

      {/* Forward cockpit canopy */}
      <polygon
        points="318,98 378,115 362,129 306,120"
        fill="url(#canopyGlow)"
        stroke="#aefaff"
        strokeWidth="1.3"
      />

      {/* Near wing (lower starboard side) */}
      <polygon
        points="152,148 278,154 240,212 138,194 118,166"
        fill="#1b2f36"
        stroke="#00e5ff"
        strokeWidth="1.6"
      />
      <polygon
        points="162,160 248,164 226,196 150,184"
        fill="#101f24"
        stroke="#39ff14"
        strokeOpacity="0.6"
        strokeWidth="1"
      />

      {/* Nacelle / Engine pods */}
      <rect x="94" y="109" width="38" height="22" rx="3" fill="#122127" stroke="#5cf2ff" strokeWidth="1.4" />
      <rect x="104" y="137" width="36" height="20" rx="3" fill="#122127" stroke="#5cf2ff" strokeWidth="1.4" />
      <rect x="106" y="92" width="30" height="14" rx="2" fill="#122127" stroke="#00e5ff" strokeWidth="1.2" />

      {/* Glowing digital circuit traces on hull */}
      <g stroke="#39ff14" strokeWidth="1.3" strokeLinecap="round" opacity="0.85">
        <path d="M168 124H224L238 114H284" />
        <path d="M174 138H248L264 146H316" stroke="#00e5ff" />
        <circle cx="284" cy="114" r="2.5" fill="#39ff14" />
        <circle cx="316" cy="146" r="2.5" fill="#00e5ff" />
        <circle cx="224" cy="124" r="2" fill="#ffbe0b" stroke="none" />
      </g>

      {/* Nose sensor emitter */}
      <circle cx="446" cy="133" r="3" fill="#39ff14" filter="url(#cyanGlow)" />
      <path d="M406 122L448 133L404 146" stroke="#5cf2ff" strokeWidth="1.2" />
    </svg>
  );
}
