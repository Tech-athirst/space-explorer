interface TelemetryGaugeProps {
  label: string;
  value: number;
  unit?: string;
  code?: string;
  segments?: number;
  statusText?: string;
  accent?: 'cyan' | 'green' | 'amber' | 'critical';
}

export function TelemetryGauge({
  label,
  value,
  unit = '%',
  code,
  segments = 16,
  statusText,
  accent,
}: TelemetryGaugeProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const resolvedAccent =
    accent ?? (clamped <= 35 ? 'critical' : clamped <= 68 ? 'amber' : 'green');

  const colorMap = {
    cyan: 'var(--cyan)',
    green: '#39ff14',
    amber: '#ffbe0b',
    critical: '#ff3b5c',
  };
  const barColor = colorMap[resolvedAccent];
  const filledCount = Math.round((clamped / 100) * segments);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
          {code && (
            <span className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--text-muted)', flexShrink: 0 }}>
              [{code}]
            </span>
          )}
          <span
            className="font-display"
            style={{
              fontSize: '0.7rem',
              letterSpacing: '0.07em',
              color: 'var(--text-primary)',
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', flexShrink: 0 }}>
          {statusText && (
            <span className="font-mono" style={{ fontSize: '0.65rem', color: barColor, whiteSpace: 'nowrap' }}>
              {statusText}
            </span>
          )}
          <span
            className="font-mono"
            style={{
              fontSize: '0.9rem',
              fontWeight: 700,
              color: barColor,
            }}
          >
            {clamped}
            {unit}
          </span>
        </div>
      </div>

      {/* Segmented cyber meter */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))`,
          gap: '3px',
          padding: '4px',
          background: 'rgba(2, 8, 16, 0.85)',
          border: '1px solid var(--cyan-dim)',
        }}
      >
        {Array.from({ length: segments }).map((_, index) => {
          const active = index < filledCount;
          return (
            <span
              key={index}
              style={{
                height: 8,
                background: active ? barColor : 'rgba(131, 184, 201, 0.12)',
                transform: 'skewX(-16deg)',
                transition: 'background 0.25s ease',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

/**
 * Circular + angled pill loading indicator directly inspired by the "50% LOADING.." element in the reference image.
 */
export function CyberLoadingGauge({
  percent,
  label = 'SYSTEM SYNC',
}: {
  percent: number;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 24;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <svg width="64" height="64" viewBox="0 0 64 64" style={{ flexShrink: 0 }}>
        <circle cx="32" cy="32" r="29" stroke="#00e5ff" strokeOpacity="0.28" strokeWidth="1.2" fill="none" strokeDasharray="5 3" />
        <circle cx="32" cy="32" r={r} stroke="rgba(0, 229, 255, 0.16)" strokeWidth="5" fill="rgba(4, 18, 30, 0.8)" />
        <circle
          cx="32"
          cy="32"
          r={r}
          stroke="#00e5ff"
          strokeWidth="5"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="butt"
          transform="rotate(-90 32 32)"
        />
        <text
          x="32"
          y="36"
          textAnchor="middle"
          fill="#d8f8ff"
          fontSize="12"
          fontWeight="700"
          fontFamily="Share Tech Mono, monospace"
        >
          {clamped}%
        </text>
      </svg>

      <div style={{ flex: 1, minWidth: 140 }}>
        <div
          className="font-mono"
          style={{
            fontSize: '0.72rem',
            letterSpacing: '0.16em',
            color: 'var(--cyan-bright)',
            marginBottom: '4px',
          }}
        >
          {label}..
        </div>
        <div
          style={{
            height: 14,
            border: '1px solid rgba(0, 229, 255, 0.6)',
            background: 'rgba(2, 12, 22, 0.88)',
            padding: '2px',
            clipPath: 'polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${clamped}%`,
              height: '100%',
              background:
                'repeating-linear-gradient(-55deg, #00e5ff, #00e5ff 6px, #39ff14 6px, #39ff14 10px)',
              boxShadow: '0 0 10px rgba(0, 229, 255, 0.55)',
              transition: 'width 0.35s ease',
            }}
          />
        </div>
      </div>
    </div>
  );
}
