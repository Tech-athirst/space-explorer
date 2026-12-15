import type { GameSettings, HudColorProfile } from '../../types/game';
import { sfx } from '../../utils/audio';
import { MetallicConsole } from '../HUD/MetallicConsole';
import { SciFiFrame } from '../HUD/SciFiFrame';

interface SettingsScreenProps {
  settings: GameSettings;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onResetProgress: () => void;
}

const HUD_PROFILES: Array<{ id: HudColorProfile; label: string; color: string; desc: string }> = [
  {
    id: 'cyber-cyan',
    label: 'CYBER CYAN + PHOSPHOR',
    color: '#00e5ff',
    desc: 'Default deep-navy & electric turquoise bridge OS profile.',
  },
  {
    id: 'phosphor-green',
    label: 'RETRO PHOSPHOR GREEN',
    color: '#39ff14',
    desc: 'Classic monochrome terminal phosphor vector styling.',
  },
  {
    id: 'amber-tactical',
    label: 'AMBER TACTICAL ALERT',
    color: '#ffbe0b',
    desc: 'High-contrast amber command telemetry profile.',
  },
];

export function SettingsScreen({
  settings,
  onUpdateSettings,
  onResetProgress,
}: SettingsScreenProps) {
  return (
    <main
      style={{
        flex: 1,
        padding: '18px 20px 34px',
        maxWidth: 1120,
        width: '100%',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '18px',
      }}
    >
      <MetallicConsole label="SHIP OS CONFIGURATION" subLabel="AUDIO // DISPLAY // MEMORY">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '18px',
          }}
        >
          {/* Audio Synthesizer Settings */}
          <SciFiFrame title="WEB AUDIO SYNTHESIZER" tag="SFX ENGINE" accent="cyan">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div className="font-display" style={{ fontSize: '0.88rem', color: '#ffffff' }}>
                    UI & TELEMETRY SFX
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Synthesized tactile clicks, scans, and alert tones.
                  </div>
                </div>
                <button
                  type="button"
                  className={`cyber-btn ${settings.audioEnabled ? 'cyber-btn--green' : ''}`}
                  style={{ padding: '7px 14px', fontSize: '0.74rem' }}
                  onClick={() => {
                    const next = !settings.audioEnabled;
                    onUpdateSettings({ audioEnabled: next });
                    if (next) {
                      sfx.configure(true, settings.sfxVolume);
                      sfx.playConfirm();
                    }
                  }}
                >
                  {settings.audioEnabled ? 'ENABLED' : 'MUTED'}
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                    MASTER SFX GAIN
                  </span>
                  <span className="font-mono" style={{ fontSize: '0.8rem', color: 'var(--cyan-bright)' }}>
                    {Math.round(settings.sfxVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(settings.sfxVolume * 100)}
                  onChange={(e) => {
                    const vol = Number(e.target.value) / 100;
                    onUpdateSettings({ sfxVolume: vol });
                    sfx.configure(settings.audioEnabled, vol);
                  }}
                  style={{ accentColor: 'var(--cyan)', cursor: 'pointer' }}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button
                  type="button"
                  className="cyber-btn"
                  style={{ padding: '7px 12px', fontSize: '0.7rem' }}
                  onClick={() => sfx.playConfirm()}
                >
                  TEST CONFIRM
                </button>
                <button
                  type="button"
                  className="cyber-btn"
                  style={{ padding: '7px 12px', fontSize: '0.7rem' }}
                  onClick={() => sfx.playScan()}
                >
                  TEST SCAN
                </button>
                <button
                  type="button"
                  className="cyber-btn cyber-btn--amber"
                  style={{ padding: '7px 12px', fontSize: '0.7rem' }}
                  onClick={() => sfx.playAlert()}
                >
                  TEST ALERT
                </button>
              </div>
            </div>
          </SciFiFrame>

          {/* Holographic Visual Settings */}
          <SciFiFrame title="HOLOGRAPHIC INTERFACE" tag="RENDERER" accent="green">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div className="font-display" style={{ fontSize: '0.88rem', color: '#ffffff' }}>
                    CRT SCANLINE OVERLAY
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Retro-futuristic horizontal raster lines and vignette.
                  </div>
                </div>
                <button
                  type="button"
                  className={`cyber-btn ${settings.scanlinesEnabled ? 'cyber-btn--green' : ''}`}
                  style={{ padding: '7px 14px', fontSize: '0.74rem' }}
                  onClick={() => {
                    sfx.playClick();
                    onUpdateSettings({ scanlinesEnabled: !settings.scanlinesEnabled });
                  }}
                >
                  {settings.scanlinesEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div className="font-display" style={{ fontSize: '0.88rem', color: '#ffffff' }}>
                    STARFIELD & HUD ANIMATIONS
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Toggle drifting stars, radar sweep, and floating ship motion.
                  </div>
                </div>
                <button
                  type="button"
                  className={`cyber-btn ${settings.animationsEnabled ? 'cyber-btn--green' : ''}`}
                  style={{ padding: '7px 14px', fontSize: '0.74rem' }}
                  onClick={() => {
                    sfx.playClick();
                    onUpdateSettings({ animationsEnabled: !settings.animationsEnabled });
                  }}
                >
                  {settings.animationsEnabled ? 'ACTIVE' : 'STATIC'}
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div className="font-display" style={{ fontSize: '0.88rem', color: '#ffffff' }}>
                    NEON GLOW INTENSITY
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Boost border luminance across tactical frames.
                  </div>
                </div>
                <button
                  type="button"
                  className={`cyber-btn ${settings.glowIntensity === 'overdrive' ? 'cyber-btn--primary' : ''}`}
                  style={{ padding: '7px 14px', fontSize: '0.74rem' }}
                  onClick={() => {
                    sfx.playClick();
                    onUpdateSettings({
                      glowIntensity: settings.glowIntensity === 'standard' ? 'overdrive' : 'standard',
                    });
                  }}
                >
                  {settings.glowIntensity.toUpperCase()}
                </button>
              </div>
            </div>
          </SciFiFrame>
        </div>

        {/* HUD Accent Profile Selector */}
        <div style={{ marginTop: '18px' }}>
          <SciFiFrame title="HUD SPECTRUM PROFILE" tag="COLOR MATRIX" accent="cyan">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              {HUD_PROFILES.map((profile) => {
                const selected = settings.hudProfile === profile.id;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => {
                      sfx.playConfirm();
                      onUpdateSettings({ hudProfile: profile.id });
                    }}
                    onMouseEnter={() => sfx.playHover()}
                    style={{
                      textAlign: 'left',
                      padding: '12px',
                      cursor: 'pointer',
                      background: selected ? `${profile.color}1e` : 'rgba(4, 14, 26, 0.8)',
                      border: `1.5px solid ${selected ? profile.color : 'rgba(0, 229, 255, 0.25)'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span
                        style={{
                          width: 12,
                          height: 12,
                          background: profile.color,
                          boxShadow: `0 0 10px ${profile.color}`,
                        }}
                      />
                      <span className="font-display" style={{ fontSize: '0.8rem', color: '#ffffff' }}>
                        {profile.label}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{profile.desc}</div>
                  </button>
                );
              })}
            </div>
          </SciFiFrame>
        </div>

        {/* Memory & Reset */}
        <div
          style={{
            marginTop: '18px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            paddingTop: '14px',
            borderTop: '1px solid rgba(0, 229, 255, 0.25)',
          }}
        >
          <div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
            LOCAL STORAGE PERSISTENCE: ACTIVE // AUTO-SAVES TELEMETRY & MISSION SELECTION
          </div>
          <button
            type="button"
            className="cyber-btn cyber-btn--amber"
            onClick={() => {
              sfx.playAlert();
              onResetProgress();
            }}
          >
            RESET SHIP MEMORY
          </button>
        </div>
      </MetallicConsole>
    </main>
  );
}
