import type { GameState, ScreenId } from '../../types/game';
import { sfx } from '../../utils/audio';
import { MetallicConsole } from '../HUD/MetallicConsole';
import { SciFiFrame } from '../HUD/SciFiFrame';
import { LogicGateIcon, PowerCoreIcon, RadarTargetIcon, SpaceshipSchematic } from '../HUD/TechIcons';
import { CyberLoadingGauge } from '../HUD/TelemetryGauge';
import { WireframeGlobe } from '../HUD/WireframeGlobe';

interface MainMenuProps {
  gameState: GameState;
  onStartNew: () => void;
  onContinue: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export function MainMenu({ gameState, onStartNew, onContinue, onNavigate }: MainMenuProps) {
  const activeMission = gameState.missions.find((m) => m.id === gameState.activeMissionId);
  const completedCount = gameState.missions.filter((m) => m.status === 'completed').length;

  return (
    <main
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '28px 24px 40px',
        maxWidth: 1320,
        width: '100%',
        margin: '0 auto',
        gap: '24px',
      }}
    >
      {/* Top tactical status ribbon */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          borderBottom: '1px solid rgba(0, 229, 255, 0.25)',
          paddingBottom: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="tag-badge">OS BUILD // STAGE 01</span>
          <span className="tag-badge tag-badge--green">DIGITAL LOGIC CORE ONLINE</span>
        </div>
        <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          VESSEL: USSV LOGIC-09 &nbsp;//&nbsp; SECTOR: {gameState.telemetry.coordinates.sector}
        </div>
      </div>

      {/* Main Split Hero: Left Menu Command + Right Holographic Vessel Preview */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '24px',
          alignItems: 'stretch',
        }}
      >
        {/* Left: Game Title & Action Stack */}
        <SciFiFrame title="COMMAND UPLINK" tag="BRIDGE TERMINAL" accent="cyan">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '100%', justifyContent: 'space-between' }}>
            <div>
              <div
                className="font-mono"
                style={{
                  fontSize: '0.75rem',
                  letterSpacing: '0.24em',
                  color: 'var(--green-soft)',
                  marginBottom: '6px',
                }}
              >
                &gt;&gt; DIGITAL ELECTRONICS SPACE SIMULATION
              </div>

              <h1
                className="font-display"
                style={{
                  margin: 0,
                  fontSize: 'clamp(2.2rem, 4.4vw, 3.45rem)',
                  fontWeight: 900,
                  lineHeight: 1.02,
                  letterSpacing: '0.12em',
                  color: '#ffffff',
                  textShadow:
                    '0 0 18px rgba(0, 229, 255, 0.65), 0 0 38px rgba(0, 229, 255, 0.28)',
                }}
              >
                SPACE
                <span style={{ display: 'block', color: 'var(--cyan-bright)' }}>EXPLORER</span>
              </h1>

              <p
                style={{
                  margin: '12px 0 0',
                  color: 'var(--text-secondary)',
                  fontSize: '0.98rem',
                  lineHeight: 1.5,
                  maxWidth: 460,
                }}
              >
                Pilot <strong style={{ color: 'var(--text-primary)' }}>USSV LOGIC-09</strong> across uncharted
                star sectors. Diagnose failing avionics, wire digital logic circuits, and restore critical
                spacecraft systems under deep-space emergencies.
              </p>
            </div>

            {/* Primary Menu Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
              <button
                type="button"
                className="cyber-btn cyber-btn--primary"
                style={{ justifyContent: 'space-between', padding: '14px 20px', fontSize: '0.95rem' }}
                onMouseEnter={() => sfx.playHover()}
                onClick={() => {
                  sfx.playBoot();
                  onStartNew();
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                  <PowerCoreIcon size={20} />
                  START MISSION
                </span>
                <span className="font-mono" style={{ fontSize: '0.74rem' }}>
                  [LAUNCH BRIDGE]
                </span>
              </button>

              <button
                type="button"
                className="cyber-btn cyber-btn--green"
                style={{ justifyContent: 'space-between', padding: '12px 20px' }}
                onMouseEnter={() => sfx.playHover()}
                onClick={() => {
                  sfx.playConfirm();
                  onContinue();
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                  <RadarTargetIcon size={19} />
                  CONTINUE
                </span>
                <span className="font-mono" style={{ fontSize: '0.72rem' }}>
                  {gameState.hasStarted
                    ? `XP ${gameState.telemetry.xp} // ${completedCount}/${gameState.missions.length} DONE`
                    : 'RESUME ACTIVE LOG'}
                </span>
              </button>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  className="cyber-btn"
                  onMouseEnter={() => sfx.playHover()}
                  onClick={() => {
                    sfx.playClick();
                    onNavigate('missions');
                  }}
                >
                  <LogicGateIcon size={18} />
                  MISSIONS
                </button>

                <button
                  type="button"
                  className="cyber-btn"
                  onMouseEnter={() => sfx.playHover()}
                  onClick={() => {
                    sfx.playClick();
                    onNavigate('settings');
                  }}
                >
                  SETTINGS
                </button>
              </div>
            </div>

            <div
              style={{
                borderTop: '1px solid rgba(0, 229, 255, 0.2)',
                paddingTop: '12px',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <CyberLoadingGauge percent={88} label="AVIONICS KERNEL READY" />
            </div>
          </div>
        </SciFiFrame>

        {/* Right: Metallic Spaceship Console with Moving Spacecraft */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <MetallicConsole label="VESSEL RECONNAISSANCE" subLabel="LIVE TELEMETRY STREAM">
            <div
              style={{
                position: 'relative',
                minHeight: 255,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              {/* Moving starship animation */}
              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '6px 0',
                }}
              >
                <div className="anim-float" style={{ width: '100%', maxWidth: 460 }}>
                  <SpaceshipSchematic showExhaust />
                </div>
              </div>

              {/* Bottom tactical bar inside metallic console */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr',
                  alignItems: 'center',
                  gap: '14px',
                  paddingTop: '8px',
                  borderTop: '1px solid rgba(0, 229, 255, 0.24)',
                }}
              >
                <WireframeGlobe size={70} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <span className="font-display" style={{ fontSize: '0.78rem', color: 'var(--green-soft)' }}>
                      PRIORITY ALERT: {activeMission ? activeMission.code : 'STANDBY'}
                    </span>
                    <span className="tag-badge tag-badge--amber">
                      {gameState.warnings.length} SYSTEM FAULTS
                    </span>
                  </div>
                  <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--text-primary)' }}>
                    {activeMission ? activeMission.title : 'ALL SYSTEMS NOMINAL'}
                  </div>
                  <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                    COORDS: X {gameState.telemetry.coordinates.x} // Y {gameState.telemetry.coordinates.y} // Z{' '}
                    {gameState.telemetry.coordinates.z}
                  </div>
                </div>
              </div>
            </div>
          </MetallicConsole>

          {/* Quick preview cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '12px' }}>
            <SciFiFrame accent="cyan">
              <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                [HULL]
              </div>
              <div className="font-display" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--cyan-bright)' }}>
                {gameState.telemetry.hull}%
              </div>
              <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                ARMOR INTEGRITY
              </div>
            </SciFiFrame>

            <SciFiFrame accent="green">
              <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                [OXYGEN]
              </div>
              <div className="font-display" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--green-soft)' }}>
                {gameState.telemetry.oxygen}%
              </div>
              <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                LIFE SUPPORT
              </div>
            </SciFiFrame>

            <SciFiFrame accent="amber">
              <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                [POWER]
              </div>
              <div className="font-display" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--amber)' }}>
                {gameState.telemetry.power}%
              </div>
              <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                BUS LOAD
              </div>
            </SciFiFrame>
          </div>
        </div>
      </div>
    </main>
  );
}
