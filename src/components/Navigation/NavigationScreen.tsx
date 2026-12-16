import { Painting } from '../Storybook'
import { useState } from 'react';
import { CELESTIAL_BODIES, SPACE_REGIONS } from '../../game/gameData';
import type { CelestialBody, GameState } from '../../types/game';
import { sfx } from '../../audio/effects';
import { MetallicConsole } from '../HUD/MetallicConsole';
import { SciFiFrame } from '../HUD/SciFiFrame';
import { CelestialVectorIcon } from '../HUD/TechIcons';
import { TelemetryGauge } from '../HUD/TelemetryGauge';
import { WireframeGlobe } from '../HUD/WireframeGlobe';

const exercises:Record<string,[string,string]>={
  'aether-prime':['signals','Use a single indicator to show whether the solar array is supplying power.'],
  'gatekeeper-stn':['and','Test a docking interlock. Both clearance signals must be HIGH before the airlock opens.'],
  'andromeda-belt':['xor','Compare two sensor readings. Raise a warning when their bits disagree.'],
  'karnaugh-iv':['boolean','Simplify a noisy receiver circuit by finding the input that never changes its output.'],
  'chronos-pulsar':['half','Add two timing pulses and track the carry when both arrive together.'],
  'omega-rift':['graduation','Check the enable key and both sensors before granting docking clearance.']
}

interface NavigationScreenProps {
  onSelectMission: (id:string) => void;
  gameState: GameState;
  onSelectBody: (bodyId: string) => void;
  onJumpToBody: (body: CelestialBody) => void;
}

export function NavigationScreen({
  gameState,
  onSelectBody,
  onJumpToBody,
  onSelectMission,
}: NavigationScreenProps) {
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [jumpMessage, setJumpMessage] = useState<string | null>(null);

  const selectedBody =
    CELESTIAL_BODIES.find((b) => b.id === gameState.selectedBodyId) ?? CELESTIAL_BODIES[0];

  const visibleBodies =
    regionFilter === 'all'
      ? CELESTIAL_BODIES
      : CELESTIAL_BODIES.filter((b) => b.regionId === regionFilter);

  const isCurrentLocation =
    Math.abs(gameState.telemetry.coordinates.x - selectedBody.coords.x) < 0.2 &&
    Math.abs(gameState.telemetry.coordinates.y - selectedBody.coords.y) < 0.2;

  const [labId,exercise]=exercises[selectedBody.id] ?? exercises['aether-prime']
  const labs=gameState.missions
  const next=labs.findIndex(m=>m.status!=='completed')
  const target=labs.findIndex(m=>m.id===labId)
  const locked=next>=0 && target>next
  const lab=labs[locked?next:target]

  const canJump = selectedBody.unlocked && !isCurrentLocation && gameState.telemetry.fuel >= selectedBody.fuelCost;

  const handleJump = () => {
    if (!canJump) return;
    sfx.playScan();
    onJumpToBody(selectedBody);
    setJumpMessage(`TRAJECTORY LOCKED -> ARRIVED AT ${selectedBody.name}`);
  };

  return (
    <main
      style={{
        flex: 1,
        padding: '18px 20px 30px',
        maxWidth: 1440,
        width: '100%',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      {/* Region filter bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button
            type="button"
            className={`cyber-btn ${regionFilter === 'all' ? 'cyber-btn--primary' : ''}`}
            style={{ padding: '7px 14px', fontSize: '0.72rem' }}
            onClick={() => {
              sfx.playClick();
              setRegionFilter('all');
            }}
          >
            ALL SECTORS
          </button>
          {SPACE_REGIONS.map((region) => (
            <button
              key={region.id}
              type="button"
              className={`cyber-btn ${regionFilter === region.id ? 'cyber-btn--primary' : ''}`}
              style={{ padding: '7px 14px', fontSize: '0.72rem' }}
              onClick={() => {
                sfx.playClick();
                setRegionFilter(region.id);
              }}
            >
              [{region.code}] {region.name}
            </button>
          ))}
        </div>

        <span className="tag-badge">
          CURRENT SECTOR: {gameState.telemetry.coordinates.sector}
        </span>
      </div>

      {/* Main Split: Tactical Star Map + Target Lock Telemetry */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(380px, 1.5fr) minmax(310px, 420px)',
          gap: '18px',
          alignItems: 'start',
        }}
        className="nav-grid"
      >
        <MetallicConsole label="Sector map" subLabel="Select a destination">
          <div
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '16 / 10',
              minHeight: 340,
              background:
                'radial-gradient(circle at 26% 36%, rgba(145, 197, 189, 0.14), transparent 44%), radial-gradient(circle at 75% 65%, rgba(151, 199, 162, 0.08), transparent 40%), #031119',
              border: '1px solid rgba(145, 197, 189, 0.35)',
              overflow: 'hidden',
            }}
          >
            {/* Coordinate SVG grid & trajectory vectors */}
            <svg
              viewBox="0 0 100 64"
              preserveAspectRatio="none"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
            >
              {/* Concentric range arcs */}
              <circle cx="18" cy="28" r="22" stroke="#91c5bd" strokeOpacity="0.16" strokeWidth="0.25" fill="none" strokeDasharray="1.5 1.5" />
              <circle cx="18" cy="28" r="44" stroke="#91c5bd" strokeOpacity="0.12" strokeWidth="0.25" fill="none" />
              <circle cx="18" cy="28" r="68" stroke="#91c5bd" strokeOpacity="0.1" strokeWidth="0.25" fill="none" strokeDasharray="2 2" />

              {/* Plotted vector line from Aether / current origin to selected target */}
              {visibleBodies.map((b, idx) => {
                if (idx === 0) return null;
                const prev = visibleBodies[idx - 1];
                return (
                  <line
                    key={`lane-${b.id}`}
                    x1={prev.x}
                    y1={(prev.y / 100) * 64}
                    x2={b.x}
                    y2={(b.y / 100) * 64}
                    stroke="#91c5bd"
                    strokeOpacity="0.18"
                    strokeWidth="0.25"
                    strokeDasharray="1 1"
                  />
                );
              })}

              {/* Highlighted course vector to selected node */}
              <line
                x1={18}
                y1={(44 / 100) * 64}
                x2={selectedBody.x}
                y2={(selectedBody.y / 100) * 64}
                stroke={selectedBody.unlocked ? '#97c7a2' : '#ef907b'}
                strokeWidth="0.45"
                strokeDasharray="1.5 1"
              />
            </svg>

            {/* Interactive Celestial Nodes */}
            {visibleBodies.map((body) => {
              const selected = body.id === selectedBody.id;
              const nodeColor = !body.unlocked
                ? '#64748b'
                : body.hasEmergency
                  ? '#efbf79'
                  : body.type === 'station'
                    ? '#91c5bd'
                    : '#97c7a2';

              return (
                <button
                  key={body.id}
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setJumpMessage(null);
                    onSelectBody(body.id);
                  }}
                  onMouseEnter={() => sfx.playHover()}
                  style={{
                    position: 'absolute',
                    left: `${body.x}%`,
                    top: `${body.y}%`,
                    transform: 'translate(-50%, -50%)',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                    color: nodeColor,
                    padding: '4px',
                  }}
                >
                  <div
                    style={{
                      width: selected ? 44 : 36,
                      height: selected ? 44 : 36,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: `${nodeColor}1a`,
                      border: `1.5px solid ${selected ? '#ffffff' : nodeColor}`,
                      boxShadow: selected
                        ? `0 0 20px ${nodeColor}, inset 0 0 10px ${nodeColor}66`
                        : `0 0 10px ${nodeColor}55`,
                      transition: 'all 0.16s ease',
                    }}
                  >
                    <CelestialVectorIcon type={body.type} size={selected ? 22 : 18} />
                  </div>
                  <span
                    className="font-mono"
                    style={{
                      fontSize: '0.66rem',
                      padding: '1px 6px',
                      background: 'rgba(2, 10, 18, 0.88)',
                      border: `1px solid ${selected ? '#ffffff' : `${nodeColor}66`}`,
                      color: selected ? '#ffffff' : nodeColor,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {body.name}
                    {body.hasEmergency ? ' [!]' : ''}
                  </span>
                </button>
              );
            })}

            {/* Bottom map legend */}
            <div
              className="font-mono"
              style={{
                position: 'absolute',
                left: 10,
                bottom: 8,
                display: 'flex',
                flexWrap: 'wrap',
                gap: '12px',
                fontSize: '0.68rem',
                background: 'rgba(2, 10, 18, 0.82)',
                padding: '4px 10px',
                border: '1px solid rgba(145, 197, 189, 0.28)',
              }}
            >
              <span style={{ color: '#97c7a2' }}>● SAFE ORBIT</span>
              <span style={{ color: '#91c5bd' }}>● RELAY STATION</span>
              <span style={{ color: '#efbf79' }}>● EMERGENCY SIGNAL</span>
              <span style={{ color: '#64748b' }}>● LOCKED REGION</span>
            </div>
          </div>
        </MetallicConsole>

        {/* Right: Target Telemetry & Jump Control */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <SciFiFrame
            title={selectedBody.name}
            tag={selectedBody.designation}
            accent={selectedBody.hasEmergency ? 'amber' : selectedBody.unlocked ? 'cyan' : 'critical'}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <WireframeGlobe
                  size={74}
                  color={selectedBody.hasEmergency ? '#efbf79' : '#97c7a2'}
                  secondaryColor="#91c5bd"
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                    <span className="tag-badge">{selectedBody.type.toUpperCase()}</span>
                    <span
                      className={`tag-badge ${
                        selectedBody.threatLevel === 'SAFE'
                          ? 'tag-badge--green'
                          : selectedBody.threatLevel === 'CAUTION'
                            ? 'tag-badge--amber'
                            : 'tag-badge--critical'
                      }`}
                    >
                      {selectedBody.threatLevel}
                    </span>
                  </div>
                  <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                    X {selectedBody.coords.x} // Y {selectedBody.coords.y} // Z {selectedBody.coords.z}
                  </div>
                </div>
              </div>

              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                {selectedBody.description}
              </p>

              <TelemetryGauge
                label="BEACON SIGNAL"
                code="SIG"
                value={selectedBody.signalStrength}
                accent={selectedBody.signalStrength > 65 ? 'green' : 'amber'}
              />

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '10px',
                  padding: '10px',
                  background: 'rgba(2, 10, 20, 0.72)',
                  border: '1px solid rgba(145, 197, 189, 0.25)',
                }}
              >
                <div>
                  <div className="font-mono" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                    FUEL REQUIRED
                  </div>
                  <div className="font-display" style={{ fontSize: '1.05rem', color: 'var(--cyan-bright)' }}>
                    {selectedBody.fuelCost}% DEUTERIUM
                  </div>
                </div>
                <div>
                  <div className="font-mono" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                    SHIP FUEL RESERVE
                  </div>
                  <div className="font-display" style={{ fontSize: '1.05rem', color: 'var(--green-soft)' }}>
                    {gameState.telemetry.fuel}%
                  </div>
                </div>
              </div>

              <div>
                <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                  DETECTED MATERIALS / MODULES
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {selectedBody.resources.map((res) => (
                    <span key={res} className="tag-badge tag-badge--green">
                      {res}
                    </span>
                  ))}
                </div>
              </div>

              {jumpMessage && (
                <div
                  className="font-mono"
                  style={{
                    padding: '8px 10px',
                    background: 'rgba(151, 199, 162, 0.12)',
                    border: '1px solid rgba(151, 199, 162, 0.5)',
                    color: 'var(--green-soft)',
                    fontSize: '0.76rem',
                  }}
                >
                  &gt; {jumpMessage}
                </div>
              )}

              <button
                type="button"
                className="cyber-btn cyber-btn--primary"
                disabled={!canJump}
                onMouseEnter={() => sfx.playHover()}
                onClick={handleJump}
              >
                {isCurrentLocation
                  ? 'SHIP IN ORBIT'
                  : !selectedBody.unlocked
                    ? 'SECTOR LOCKED'
                    : gameState.telemetry.fuel < selectedBody.fuelCost
                      ? 'INSUFFICIENT FUEL'
                      : `PLOT COURSE & JUMP (-${selectedBody.fuelCost}% FUEL)`}
              </button>
            </div>
          </SciFiFrame>

          <SciFiFrame title="Flight training" tag={labs[target].code}>
            <div style={{display:'grid',gap:10}}>
              <strong>{labs[target].title}</strong>
              <p style={{color:'var(--text-secondary)',lineHeight:1.45}}>{exercise}</p>
              {locked&&<small>Pass labs through {labs[target-1].code} to unlock this exercise.</small>}
              <button className="cyber-btn" onClick={()=>{sfx.playClick();onSelectMission(lab.id)}}>
                {locked?'Next prerequisite':lab.status==='completed'?'Review lab':'Open lab'} · {lab.title}
              </button>
            </div>
          </SciFiFrame>
          <SciFiFrame title="Flight deck" tag="Training simulator">
            <Painting shot="orbit"/>
          </SciFiFrame>
        </div>
      </div>

      <style>{`
        @media (max-width: 1080px) {
          .nav-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </main>
  );
}
