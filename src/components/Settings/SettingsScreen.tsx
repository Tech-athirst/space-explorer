import type { GameSettings, HudColorProfile } from '../../types/game';
import { Mixer } from '../Opening'
import { sfx } from '../../audio/effects';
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
    label: 'Sea glass',
    color: '#95c9c4',
    desc: 'Cool blue-green instrument markings.',
  },
  {
    id: 'phosphor-green',
    label: 'Sage',
    color: '#a1cda6',
    desc: 'A softer green for long sessions.',
  },
  {
    id: 'amber-tactical',
    label: 'Brass',
    color: '#e2b376',
    desc: 'Warm amber instrument markings.',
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
      <SciFiFrame title="Graphics quality">
        <div className="tools">
          {(['High Quality','Balanced','Performance'] as const).map(quality=>
            <button key={quality} aria-pressed={quality===settings.quality}
              className={'cyber-btn '+(quality===settings.quality?'cyber-btn--primary':'')}
              onClick={()=>onUpdateSettings({quality})}>{quality}</button>)}
        </div>
      </SciFiFrame>
      <MetallicConsole label="Settings" subLabel="">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))',
            gap: '18px',
          }}
        >
          {/* Audio Synthesizer Settings */}
          <SciFiFrame title="Sound" tag="" accent="cyan">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div className="font-display" style={{ fontSize: '0.88rem', color: '#ffffff' }}>
                    Master audio
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Mute all channels together.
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
                      sfx.playConfirm();
                    }
                  }}
                >
                  {settings.audioEnabled ? 'ENABLED' : 'MUTED'}
                </button>
              </div>

              <Mixer settings={settings} update={onUpdateSettings} compact/>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                    MASTER VOLUME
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
          <SciFiFrame title="Display" tag="" accent="green">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div className="font-display" style={{ fontSize: '0.88rem', color: '#ffffff' }}>
                    Instrument scanlines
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
                    Animation
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Camera movement, dialogue, characters and instruments.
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
                    Button emphasis
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Highlight primary controls on the bridge.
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
          <SciFiFrame title="Instrument palette" tag="" accent="cyan">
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
            LOCAL STORAGE // AUTO-SAVES TELEMETRY & MISSION SELECTION
          </div>
          <button
            type="button"
            className="cyber-btn cyber-btn--amber"
            onClick={() => {
              sfx.playAlert();
              if(window.confirm('Permanently reset lesson progress, XP, rewards and saved circuits? Your settings will be kept. This cannot be undone.')) onResetProgress();
            }}
          >
            RESET COURSE PROGRESS
          </button>
        </div>
      </MetallicConsole>
    </main>
  );
}
