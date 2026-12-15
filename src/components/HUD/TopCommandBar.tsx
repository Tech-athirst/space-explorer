import type { ScreenId, ShipTelemetry } from '../../types/game';
import { sfx } from '../../utils/audio';
import { LogicGateIcon, WarningTriangleIcon } from './TechIcons';

interface TopCommandBarProps {
  activeScreen: ScreenId;
  telemetry: ShipTelemetry;
  warningCount: number;
  audioEnabled: boolean;
  onNavigate: (screen: ScreenId) => void;
  onToggleAudio: () => void;
}

const NAV_ITEMS: Array<{ id: ScreenId; label: string; code: string }> = [
  { id: 'dashboard', label: 'DASHBOARD', code: '01' },
  { id: 'navigation', label: 'NAVIGATION', code: '02' },
  { id: 'missions', label: 'MISSIONS', code: '03' },
  { id: 'settings', label: 'SETTINGS', code: '04' },
];

export function TopCommandBar({
  activeScreen,
  telemetry,
  warningCount,
  audioEnabled,
  onNavigate,
  onToggleAudio,
}: TopCommandBarProps) {
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 40,
        background: 'linear-gradient(180deg, rgba(4, 12, 24, 0.96) 0%, rgba(3, 9, 18, 0.9) 100%)',
        borderBottom: '1px solid var(--cyan-border)',
        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(8px)',
        padding: '8px 16px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
      }}
    >
      {/* Left: Brand & Ship ID */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            onNavigate('menu');
          }}
          onMouseEnter={() => sfx.playHover()}
          title="Return to Main Menu"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--cyan-faint)',
            border: '1px solid var(--cyan-border)',
            padding: '5px 10px',
            color: 'var(--cyan-bright)',
            cursor: 'pointer',
            clipPath: 'polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%)',
          }}
        >
          <LogicGateIcon size={18} style={{ color: '#39ff14' }} />
          <div style={{ textAlign: 'left', lineHeight: 1.1 }}>
            <div className="font-display" style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.14em' }}>
              SPACE EXPLORER
            </div>
            <div className="font-mono" style={{ fontSize: '0.58rem', color: 'var(--text-secondary)' }}>
              USSV LOGIC-09 // OS v1.0
            </div>
          </div>
        </button>

        <span className="tag-badge tag-badge--green" style={{ whiteSpace: 'nowrap' }}>
          XP {telemetry.xp} // LT. ENG
        </span>
      </div>

      {/* Center: Primary OS Screen Switcher */}
      <nav aria-label="Spaceship OS Navigation" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {NAV_ITEMS.map((item) => {
          const active = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                sfx.playClick();
                onNavigate(item.id);
              }}
              onMouseEnter={() => sfx.playHover()}
              className="font-display"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 11px',
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.12em',
                cursor: 'pointer',
                color: active ? '#021218' : 'var(--text-primary)',
                background: active
                  ? 'linear-gradient(90deg, var(--cyan) 0%, #4eff9b 100%)'
                  : 'rgba(6, 20, 38, 0.72)',
                border: `1px solid ${active ? 'var(--cyan-bright)' : 'var(--cyan-border)'}`,
                boxShadow: active ? '0 0 16px var(--cyan-dim)' : 'none',
                clipPath: 'polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%)',
                transition: 'all 0.16s ease',
              }}
            >
              <span className="font-mono" style={{ fontSize: '0.64rem', opacity: active ? 0.85 : 0.6 }}>
                [{item.code}]
              </span>
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Right: Alerts & Audio */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button
          type="button"
          onClick={() => {
            sfx.playAlert();
            onNavigate('missions');
          }}
          className="tag-badge tag-badge--amber"
          style={{ cursor: 'pointer', padding: '5px 10px' }}
          title="View active system emergencies"
        >
          <WarningTriangleIcon size={14} />
          <span>{warningCount} ALERTS</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onToggleAudio();
          }}
          className="font-mono"
          style={{
            padding: '5px 10px',
            fontSize: '0.72rem',
            cursor: 'pointer',
            color: audioEnabled ? 'var(--green-soft)' : 'var(--text-muted)',
            background: 'rgba(4, 15, 28, 0.85)',
            border: `1px solid ${audioEnabled ? 'rgba(57, 255, 20, 0.45)' : 'rgba(131, 184, 201, 0.25)'}`,
          }}
        >
          SFX: {audioEnabled ? 'ON' : 'MUTED'}
        </button>
      </div>
    </header>
  );
}
