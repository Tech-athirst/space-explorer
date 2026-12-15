import type { CelestialBody } from '../../types/game';

interface RadarScopeProps {
  bodies: CelestialBody[];
  selectedBodyId?: string;
  onSelectBody?: (id: string) => void;
  size?: number;
}

export function RadarScope({ bodies, selectedBodyId, onSelectBody, size = 186 }: RadarScopeProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
      <svg width={size} height={size} viewBox="0 0 200 200" fill="none" role="img" aria-label="Tactical Space Radar">
        <defs>
          <linearGradient id="radarSweep" x1="100" y1="100" x2="100" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#39ff14" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#00e5ff" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Outer segmented cyan ring (matching top-left reference HUD rings) */}
        <circle
          cx="100"
          cy="100"
          r="92"
          stroke="#00e5ff"
          strokeWidth="3"
          strokeDasharray="24 8 10 8"
          opacity="0.7"
          className="anim-spin-slow"
          style={{ transformOrigin: '100px 100px' }}
        />
        <circle
          cx="100"
          cy="100"
          r="82"
          stroke="#00e5ff"
          strokeWidth="1.2"
          strokeDasharray="4 4"
          opacity="0.45"
          className="anim-spin-reverse"
          style={{ transformOrigin: '100px 100px' }}
        />

        {/* Inner range circles */}
        <circle cx="100" cy="100" r="72" fill="rgba(4, 24, 34, 0.72)" stroke="#00e5ff" strokeOpacity="0.35" strokeWidth="1" />
        <circle cx="100" cy="100" r="48" stroke="#00e5ff" strokeOpacity="0.25" strokeWidth="1" />
        <circle cx="100" cy="100" r="24" stroke="#00e5ff" strokeOpacity="0.22" strokeWidth="1" />

        {/* Crosshair axes */}
        <line x1="20" y1="100" x2="180" y2="100" stroke="#00e5ff" strokeOpacity="0.24" strokeWidth="1" />
        <line x1="100" y1="20" x2="100" y2="180" stroke="#00e5ff" strokeOpacity="0.24" strokeWidth="1" />

        {/* Rotating radar sweep sector */}
        <g className="anim-spin-slow" style={{ transformOrigin: '100px 100px', animationDuration: '5s' }}>
          <path d="M100 100 L100 28 A72 72 0 0 1 158 58 Z" fill="url(#radarSweep)" opacity="0.5" />
          <line x1="100" y1="100" x2="100" y2="28" stroke="#39ff14" strokeWidth="1.6" />
        </g>

        {/* Ship center dot */}
        <polygon points="100,94 105,104 100,101 95,104" fill="#5cf2ff" />

        {/* Celestial contacts */}
        {bodies.map((body) => {
          const cx = 36 + (body.x / 100) * 128;
          const cy = 36 + (body.y / 100) * 128;
          const isSelected = body.id === selectedBodyId;
          const color = !body.unlocked
            ? '#64748b'
            : body.hasEmergency
              ? '#ffbe0b'
              : '#39ff14';

          return (
            <g
              key={body.id}
              onClick={() => onSelectBody?.(body.id)}
              style={{ cursor: onSelectBody ? 'pointer' : 'default' }}
            >
              {isSelected && (
                <circle
                  cx={cx}
                  cy={cy}
                  r="8"
                  stroke="#00e5ff"
                  strokeWidth="1.2"
                  strokeDasharray="3 2"
                />
              )}
              <circle cx={cx} cy={cy} r={isSelected ? 4 : 3} fill={color} />
              <title>{`${body.name} (${body.designation})`}</title>
            </g>
          );
        })}
      </svg>

      <div
        className="font-mono"
        style={{
          display: 'flex',
          gap: '12px',
          fontSize: '0.68rem',
          color: 'var(--text-secondary)',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#39ff14' }} /> NOMINAL
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#ffbe0b' }} /> DISTRESS
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#64748b' }} /> LOCKED
        </span>
      </div>
    </div>
  );
}
