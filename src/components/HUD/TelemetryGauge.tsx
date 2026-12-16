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
    green: '#97c7a2',
    amber: '#efbf79',
    critical: '#ef907b',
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
                borderRadius: 1,
                transition: 'background 0.25s ease',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
