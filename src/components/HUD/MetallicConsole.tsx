import type { ReactNode } from 'react';

interface MetallicConsoleProps {
  label?: string;
  subLabel?: string;
  children: ReactNode;
  className?: string;
}

export function MetallicConsole({ label, subLabel, children, className = '' }: MetallicConsoleProps) {
  return (
    <div className={`metallic-bezel ${className}`}>
      {/* Decorative armored bolts on the metallic chassis */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 5,
          left: 26,
          right: 26,
          display: 'flex',
          justifyContent: 'space-between',
          pointerEvents: 'none',
        }}
      >
        <span style={{ width: 32, height: 3, background: '#686258', opacity: 0.75 }} />
        <span style={{ width: 64, height: 3, background: 'var(--cyan)', opacity: 0.5, boxShadow: '0 0 8px var(--cyan)' }} />
        <span style={{ width: 32, height: 3, background: '#686258', opacity: 0.75 }} />
      </div>

      <div className="metallic-bezel__inner" style={{ padding: '13px 16px', position: 'relative' }}>
        {(label || subLabel) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              marginBottom: '10px',
              paddingBottom: '6px',
              borderBottom: '1px solid var(--cyan-dim)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                className="anim-pulse"
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: 'var(--green)',
                  boxShadow: '0 0 8px var(--green)',
                }}
              />
              {label && (
                <span
                  className="font-display"
                  style={{
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    color: 'var(--cyan-bright)',
                  }}
                >
                  {label}
                </span>
              )}
            </div>
            {subLabel && (
              <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                {subLabel}
              </span>
            )}
          </div>
        )}
        <div style={{ position: 'relative', zIndex: 2 }}>{children}</div>
      </div>

      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: 5,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 48,
          height: 4,
          background: '#6e675a',
          clipPath: 'polygon(6px 0, calc(100% - 6px) 0, 100% 100%, 0 100%)',
        }}
      />
    </div>
  );
}
