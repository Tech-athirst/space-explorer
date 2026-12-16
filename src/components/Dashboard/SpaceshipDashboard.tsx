import { useState } from 'react';
import { CELESTIAL_BODIES } from '../../game/gameData';
import type { GameState, ScreenId, SubsystemId } from '../../types/game';
import { sfx } from '../../audio/effects';
import { MetallicConsole } from '../HUD/MetallicConsole';
import { RadarScope } from '../HUD/RadarScope';
import { SciFiFrame } from '../HUD/SciFiFrame';
import {
  SpaceshipSchematic,
  SubsystemVectorIcon,
  WarningTriangleIcon,
} from '../HUD/TechIcons';
import { TelemetryGauge } from '../HUD/TelemetryGauge';
import { WireframeGlobe } from '../HUD/WireframeGlobe';

interface SpaceshipDashboardProps {
  gameState: GameState;
  onNavigate: (screen: ScreenId) => void;
  onSelectBody: (bodyId: string) => void;
  onSelectMission: (missionId: string) => void;
}

export function SpaceshipDashboard({
  gameState,
  onNavigate,
  onSelectBody,
  onSelectMission,
}: SpaceshipDashboardProps) {
  const { telemetry, subsystems, warnings, missions, selectedBodyId } = gameState;

  const passed = missions.filter(m => m.status === 'completed').length;
  const graduated = passed === missions.length;
  const activeMission = missions[graduated ? passed - 1 : passed];
  const [selectedSubsystemId, setSelectedSubsystemId] = useState<SubsystemId>(
    subsystems.some(s => s.id === activeMission.subsystem) ? activeMission.subsystem : 'power'
  );
  const selectedSubsystem =
    subsystems.find((s) => s.id === selectedSubsystemId) ?? subsystems[0];
  const related = missions.find(m => m.subsystem === selectedSubsystem.id && m.status !== 'completed')
    ?? missions.find(m => m.subsystem === selectedSubsystem.id);
  const locked = related && missions.indexOf(related) > passed;
  const selectedBody =
    CELESTIAL_BODIES.find((b) => b.id === selectedBodyId) ?? CELESTIAL_BODIES[0];

  const statusColor = (status: string) =>
    status === 'CRITICAL' ? '#ef907b' : status === 'FAULT' ? '#efbf79' : '#97c7a2';

  return (
    <main
      style={{
        flex: 1,
        padding: '14px 18px 22px',
        maxWidth: 1440,
        width: '100%',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
      }}
    >
      {/* Main 3-Column Spaceship OS Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(290px, 330px) minmax(420px, 1fr) minmax(300px, 350px)',
          gap: '16px',
          alignItems: 'start',
        }}
        className="dashboard-grid"
      >
        {/* LEFT COLUMN: VITAL SYSTEMS & DIAGNOSTICS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <SciFiFrame
            title="Ship readings"
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
              <TelemetryGauge label="HEALTH / HULL" code="HLTH" value={telemetry.hull} statusText="ARMOR OK" />
              <TelemetryGauge label="FUEL LEVEL" code="FUEL" value={telemetry.fuel} statusText="DEUTERIUM" accent="cyan" />
              <TelemetryGauge label="OXYGEN LEVEL" code="O2-L" value={telemetry.oxygen} statusText="NOMINAL" />
              <TelemetryGauge
                label="POWER BUS"
                code="PWR"
                value={telemetry.power}
                statusText="IMBALANCE"
                accent="amber"
              />
              <TelemetryGauge
                label="ENGINE STATUS"
                code="ENG"
                value={telemetry.engineOutput}
                statusText={telemetry.engineStatus}
                accent={telemetry.engineStatus === 'NOMINAL' ? 'green' : 'amber'}
              />
            </div>
          </SciFiFrame>

          <SciFiFrame title={graduated ? 'Course complete' : 'Next classroom lab'} tag={activeMission.code} accent="green">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <span className="font-display" style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>
                  {activeMission.title}
                </span>
                <span className="tag-badge tag-badge--amber">{activeMission.difficulty}</span>
              </div>

              <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--green-soft)' }}>
                {passed} / {missions.length} labs passed · {graduated ? telemetry.xp+' XP earned' : '+'+activeMission.xpReward+' XP'}
                <progress aria-label="Labs passed" max={missions.length} value={passed} style={{width:'100%',accentColor:'var(--cyan)'}}/>
              </div>

              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                {activeMission.summary}
              </p>

              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                <button
                  type="button"
                  className="cyber-btn cyber-btn--green"
                  style={{ flex: 1, padding: '8px 12px', fontSize: '0.74rem' }}
                  onMouseEnter={() => sfx.playHover()}
                  onClick={() => {
                    sfx.playClick();
                    onSelectMission(activeMission.id);
                  }}
                >
                  {graduated ? 'Review final lab' : 'Open '+activeMission.code}
                </button>
              </div>
            </div>
          </SciFiFrame>
        </div>

        {/* CENTER COLUMN: METALLIC HOLOGRAPHIC VESSEL CONSOLE (matches bottom reference image) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <MetallicConsole label="Logic-09  /  Systems" subLabel="Select a subsystem">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Ship Blueprint + Interactive Subsystem Hotspots */}
              <div
                style={{
                  position: 'relative',
                  background: 'radial-gradient(circle at 48% 50%, rgba(145, 197, 189, 0.14), rgba(2, 16, 20, 0.6) 72%)',
                  border: '1px solid rgba(145, 197, 189, 0.28)',
                  padding: '10px',
                }}
              >
                <SpaceshipSchematic showExhaust={telemetry.engineOutput > 20} />

                {/* Interactive Hotspot Nodes */}
                {subsystems.map((node) => {
                  const isSelected = node.id === selectedSubsystem.id;
                  const c = statusColor(node.status);
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        setSelectedSubsystemId(node.id);
                      }}
                      onMouseEnter={() => sfx.playHover()}
                      title={`${node.name} (${node.integrity}%)`}
                      style={{
                        position: 'absolute',
                        left: `${node.hotspotX}%`,
                        top: `${node.hotspotY}%`,
                        transform: 'translate(-50%, -50%)',
                        width: isSelected ? 28 : 22,
                        height: isSelected ? 28 : 22,
                        borderRadius: '50%',
                        background: `${c}28`,
                        border: `2px solid ${isSelected ? '#ffffff' : c}`,
                        boxShadow: `0 0 ${isSelected ? 16 : 9}px ${c}`,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 0,
                      }}
                    >
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          background: c,
                        }}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Bottom Module / Skills Row (directly echoing bottom-right reference panel) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr',
                  gap: '12px',
                  borderTop: '1px solid rgba(145, 197, 189, 0.25)',
                  paddingTop: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                  <span className="font-display" style={{ fontSize: '0.78rem', letterSpacing: '0.18em', color: 'var(--cyan-bright)' }}>
                    SUBSYSTEM MODULES
                  </span>
                  <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, rgba(145,197,189,0.6), transparent)' }} />
                  <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                    {selectedSubsystem.code} // {selectedSubsystem.integrity}%
                  </span>
                </div>

                {/* Module Icon Selector Tiles */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '10px' }}>
                  {subsystems.map((node) => {
                    const active = node.id === selectedSubsystem.id;
                    const c = statusColor(node.status);
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => {
                          sfx.playClick();
                          setSelectedSubsystemId(node.id);
                        }}
                        onMouseEnter={() => sfx.playHover()}
                        style={{
                          position: 'relative',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                          padding: '10px 6px',
                          cursor: 'pointer',
                          color: active ? '#041418' : c,
                          background: active
                            ? 'linear-gradient(180deg, #bcd9bb 0%, #97c7a2 100%)'
                            : 'rgba(5, 30, 38, 0.78)',
                          border: `1.5px solid ${active ? '#a6c9b9' : `${c}88`}`,
                          boxShadow: active ? '0 0 18px rgba(151, 199, 162, 0.5)' : 'none',
                          borderRadius: 5,
                          transition: 'all 0.16s ease',
                        }}
                      >
                        <SubsystemVectorIcon id={node.id} size={22} />
                        <span className="font-mono" style={{ fontSize: '0.64rem', fontWeight: 700 }}>
                          {node.code.replace('SYS-', '')}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Subsystem Readout Panel */}
                <div
                  style={{
                    background: 'rgba(2, 16, 22, 0.8)',
                    border: '1px solid rgba(145, 197, 189, 0.3)',
                    padding: '12px 14px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div style={{ flex: '1 1 260px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span className="font-display" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#ffffff' }}>
                        {selectedSubsystem.name}
                      </span>
                      <span
                        className="tag-badge"
                        style={{
                          borderColor: statusColor(selectedSubsystem.status),
                          color: statusColor(selectedSubsystem.status),
                        }}
                      >
                        {selectedSubsystem.status}
                      </span>
                    </div>
                    <div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--cyan-bright)', marginBottom: '4px' }}>
                      DIGITAL CIRCUIT: {selectedSubsystem.logicTopic}
                    </div>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      {selectedSubsystem.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="cyber-btn"
                    style={{ fontSize: '0.72rem', padding: '9px 14px' }}
                    onMouseEnter={() => sfx.playHover()}
                    onClick={() => {
                      sfx.playConfirm();
                      if (related) onSelectMission(locked ? activeMission.id : related.id);
                      else onNavigate('missions');
                    }}
                  >
                    {locked ? 'Next prerequisite · '+activeMission.code : related ? 'Open '+related.code : 'View classroom'}
                  </button>
                </div>
              </div>
            </div>
          </MetallicConsole>

          {/* Navigation Quick Bar */}
          <SciFiFrame title="Coordinates" tag={telemetry.coordinates.sector} accent="cyan">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <WireframeGlobe size={66} />
                <div className="font-mono" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, auto)', gap: '8px 18px' }}>
                  <div>
                    <div style={{ fontSize: '0.64rem', color: 'var(--text-muted)' }}>AXIS X</div>
                    <div style={{ fontSize: '1.05rem', color: 'var(--cyan-bright)' }}>{telemetry.coordinates.x.toFixed(1)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.64rem', color: 'var(--text-muted)' }}>AXIS Y</div>
                    <div style={{ fontSize: '1.05rem', color: 'var(--cyan-bright)' }}>{telemetry.coordinates.y.toFixed(1)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.64rem', color: 'var(--text-muted)' }}>AXIS Z</div>
                    <div style={{ fontSize: '1.05rem', color: 'var(--cyan-bright)' }}>{telemetry.coordinates.z.toFixed(1)}</div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="cyber-btn cyber-btn--primary"
                onMouseEnter={() => sfx.playHover()}
                onClick={() => {
                  sfx.playScan();
                  onNavigate('navigation');
                }}
              >
                OPEN STAR MAP
              </button>
            </div>
          </SciFiFrame>
        </div>

        {/* RIGHT COLUMN: RADAR & WARNING NOTIFICATIONS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <SciFiFrame title="Sector radar" tag="120 LY" accent="cyan">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
              <RadarScope
                bodies={CELESTIAL_BODIES}
                selectedBodyId={selectedBodyId}
                size={156}
                onSelectBody={(id) => {
                  sfx.playClick();
                  onSelectBody(id);
                }}
              />
              <div
                style={{
                  width: '100%',
                  borderTop: '1px solid rgba(145, 197, 189, 0.2)',
                  paddingTop: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div className="font-mono" style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>
                    LOCKED CONTACT
                  </div>
                  <div className="font-display" style={{ fontSize: '0.82rem', color: 'var(--cyan-bright)' }}>
                    {selectedBody.name}
                  </div>
                </div>
                <button
                  type="button"
                  className="cyber-btn"
                  style={{ padding: '6px 10px', fontSize: '0.68rem' }}
                  onClick={() => {
                    sfx.playClick();
                    onNavigate('navigation');
                  }}
                >
                  PLOT
                </button>
              </div>
            </div>
          </SciFiFrame>

          <SciFiFrame
            title="Warning log"
            tag={`${warnings.length} ACTIVE`}
            accent="amber"
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {warnings.map((warn) => {
                const isCrit = warn.severity === 'critical';
                const color = isCrit ? '#ef907b' : '#efbf79';
                return (
                  <div
                    key={warn.id}
                    onClick={() => {
                      sfx.playClick();
                      if (warn.relatedMissionId) {
                        onSelectMission(warn.relatedMissionId);
                      }
                      else onNavigate('missions');
                    }}
                    style={{
                      cursor: 'pointer',
                      padding: '8px 10px',
                      background: isCrit ? 'rgba(255, 59, 92, 0.08)' : 'rgba(255, 190, 11, 0.08)',
                      borderTop: `1px solid ${color}66`,
                      borderRight: `1px solid ${color}66`,
                      borderBottom: `1px solid ${color}66`,
                      borderLeft: `3px solid ${color}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '3px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <span
                        className="font-mono"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', color }}
                      >
                        <WarningTriangleIcon size={14} />
                        {warn.code}
                      </span>
                      <span className="font-mono" style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>
                        {warn.timestamp}
                      </span>
                    </div>
                    <div className="font-display" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#ffffff' }}>
                      {warn.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>
                      {warn.detail}
                    </div>
                  </div>
                );
              })}


            </div>
          </SciFiFrame>
        </div>
      </div>

      {/* Responsive layout fallback */}
      <style>{`
        @media (max-width: 1180px) {
          .dashboard-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </main>
  );
}
