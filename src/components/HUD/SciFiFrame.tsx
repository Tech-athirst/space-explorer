import type { ReactNode } from 'react';

interface SciFiFrameProps {
  title?: string;
  tag?: string;
  accent?: 'cyan' | 'green' | 'amber' | 'critical';
  headerRight?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function SciFiFrame({
  title,
  tag,
  accent = 'cyan',
  headerRight,
  children,
  className = '',
}: SciFiFrameProps) {
  const variantClass =
    accent === 'amber'
      ? 'cyber-panel--amber'
      : accent === 'green'
        ? 'cyber-panel--green'
        : accent === 'critical'
          ? 'cyber-panel--critical'
          : '';

  const accentColor =
    accent === 'amber'
      ? '#ffbe0b'
      : accent === 'green'
        ? '#39ff14'
        : accent === 'critical'
          ? '#ff3b5c'
          : 'var(--cyan)';

  const borderLine =
    accent === 'amber'
      ? 'rgba(255, 190, 11, 0.25)'
      : accent === 'green'
        ? 'rgba(57, 255, 20, 0.25)'
        : accent === 'critical'
          ? 'rgba(255, 59, 92, 0.3)'
          : 'var(--cyan-dim)';

  return (
    <section
      className={`cyber-panel ${variantClass} ${className}`}
      style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}
    >
      {/* Corner tech brackets */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 4,
          left: 14,
          width: 28,
          height: 2,
          background: accentColor,
          boxShadow: `0 0 8px ${accentColor}`,
        }}
      />
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: 4,
          right: 14,
          width: 36,
          height: 2,
          background: accentColor,
          opacity: 0.75,
        }}
      />

      {(title || tag || headerRight) && (
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            borderBottom: `1px solid ${borderLine}`,
            paddingBottom: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
            <span
              style={{
                width: 8,
                height: 8,
                background: accentColor,
                boxShadow: `0 0 8px ${accentColor}`,
                transform: 'rotate(45deg)',
                flexShrink: 0,
              }}
            />
            {title && (
              <h2
                className="font-display"
                style={{
                  margin: 0,
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  letterSpacing: '0.11em',
                  color: accentColor,
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {title}
              </h2>
            )}
            {tag && (
              <span
                className="font-mono"
                style={{
                  fontSize: '0.64rem',
                  color: 'var(--text-secondary)',
                  padding: '1px 6px',
                  border: `1px solid ${borderLine}`,
                  background: 'var(--cyan-faint)',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                {tag}
              </span>
            )}
          </div>
          {headerRight && <div style={{ flexShrink: 0 }}>{headerRight}</div>}
        </header>
      )}

      <div style={{ flex: 1, minHeight: 0 }}>{children}</div>
    </section>
  );
}
