import { useState } from 'react';
import type { GameState, MissionDifficulty, MissionStatus } from '../../types/game';
import { sfx } from '../../utils/audio';
import { MetallicConsole } from '../HUD/MetallicConsole';
import { SciFiFrame } from '../HUD/SciFiFrame';
import { LogicGateIcon, SubsystemVectorIcon, WarningTriangleIcon } from '../HUD/TechIcons';
import { CyberLoadingGauge } from '../HUD/TelemetryGauge';

interface MissionControlScreenProps {
  gameState: GameState;
  onSetActiveMission: (missionId: string) => void;
}

type MissionFilter = 'all' | MissionStatus;

export function MissionControlScreen({
  gameState,
  onSetActiveMission,
}: MissionControlScreenProps) {
  const [filter, setFilter] = useState<MissionFilter>('all');
  const [inspectedId, setInspectedId] = useState<string>(gameState.activeMissionId);
  const [launchFeedback, setLaunchFeedback] = useState<string | null>(null);

  const filteredMissions =
    filter === 'all'
      ? gameState.missions
      : gameState.missions.filter((m) => m.status === filter);

  const inspectedMission =
    gameState.missions.find((m) => m.id === inspectedId) ?? gameState.missions[0];

  const difficultyBadgeClass = (diff: MissionDifficulty) => {
    if (diff === 'CADET') return 'tag-badge--green';
    if (diff === 'ENGINEER') return 'tag-badge';
    if (diff === 'ARCHITECT') return 'tag-badge--amber';
    return 'tag-badge--critical';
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
      {/* Top Filter Controls */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {(['all', 'active', 'available', 'completed'] as const).map((status) => (
            <button
              key={status}
              type="button"
              className={`cyber-btn ${filter === status ? 'cyber-btn--primary' : ''}`}
              style={{ padding: '7px 16px', fontSize: '0.72rem' }}
              onClick={() => {
                sfx.playClick();
                setFilter(status);
              }}
            >
              {status.toUpperCase()}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <span className="tag-badge tag-badge--green">
            XP REWARD POOL: {gameState.missions.reduce((acc, m) => acc + m.xpReward, 0)} XP
          </span>
          <span className="tag-badge">ACTIVE: {gameState.activeMissionId.toUpperCase()}</span>
        </div>
      </div>

      {/* Mission List + Detailed Briefing Console */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 1fr) minmax(380px, 1.25fr)',
          gap: '18px',
          alignItems: 'start',
        }}
        className="missions-grid"
      >
        {/* Left: Mission Selection Cards */}
        <SciFiFrame title="EMERGENCY MISSION LOG" tag={`${filteredMissions.length} RECORDS`} accent="cyan">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {filteredMissions.length === 0 ? (
              <div className="font-mono" style={{ padding: '20px', color: 'var(--text-muted)', textAlign: 'center' }}>
                NO MISSIONS MATCH FILTER [{filter.toUpperCase()}]
              </div>
            ) : (
              filteredMissions.map((mission) => {
                const isInspected = mission.id === inspectedMission.id;
                const isActive = mission.id === gameState.activeMissionId;
                return (
                  <button
                    key={mission.id}
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      setInspectedId(mission.id);
                      setLaunchFeedback(null);
                    }}
                    onMouseEnter={() => sfx.playHover()}
                    style={{
                      textAlign: 'left',
                      cursor: 'pointer',
                      padding: '12px 14px',
                      background: isInspected
                        ? 'linear-gradient(90deg, var(--cyan-dim), rgba(6, 20, 38, 0.92))'
                        : 'rgba(4, 14, 26, 0.82)',
                      borderTop: `1px solid ${isInspected ? 'var(--cyan-bright)' : 'var(--cyan-border)'}`,
                      borderRight: `1px solid ${isInspected ? 'var(--cyan-bright)' : 'var(--cyan-border)'}`,
                      borderBottom: `1px solid ${isInspected ? 'var(--cyan-bright)' : 'var(--cyan-border)'}`,
                      borderLeft: `4px solid ${
                        isActive ? '#39ff14' : isInspected ? 'var(--cyan)' : 'var(--cyan-dim)'
                      }`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      transition: 'all 0.16s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--cyan-bright)' }}>
                        <SubsystemVectorIcon id={mission.subsystem} size={18} />
                        <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                          {mission.code} // {mission.region}
                        </span>
                      </div>
                      <span className={`tag-badge ${difficultyBadgeClass(mission.difficulty)}`}>
                        {mission.difficulty}
                      </span>
                    </div>

                    <div className="font-display" style={{ fontSize: '0.94rem', fontWeight: 700, color: '#ffffff' }}>
                      {mission.title}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--green-soft)' }}>
                        {mission.electronicsTopic}
                      </span>
                      <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--amber)' }}>
                        +{mission.xpReward} XP
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </SciFiFrame>

        {/* Right: Metallic Mission Briefing Console */}
        <MetallicConsole label={`BRIEFING // ${inspectedMission.code}`} subLabel={inspectedMission.region}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span className={`tag-badge ${difficultyBadgeClass(inspectedMission.difficulty)}`}>
                    {inspectedMission.difficulty}
                  </span>
                  <span className="tag-badge tag-badge--green">
                    REWARD: +{inspectedMission.xpReward} XP
                  </span>
                  {inspectedMission.id === gameState.activeMissionId && (
                    <span className="tag-badge tag-badge--amber">ACTIVE DIRECTIVE</span>
                  )}
                </div>
                <h2 className="font-display" style={{ margin: 0, fontSize: '1.35rem', color: '#ffffff' }}>
                  {inspectedMission.title}
                </h2>
              </div>

              <div
                style={{
                  padding: '8px 12px',
                  background: 'rgba(0, 229, 255, 0.08)',
                  border: '1px solid rgba(0, 229, 255, 0.35)',
                  textAlign: 'right',
                }}
              >
                <div className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--text-muted)' }}>
                  HARDWARE UNLOCK
                </div>
                <div className="font-display" style={{ fontSize: '0.82rem', color: 'var(--cyan-bright)' }}>
                  {inspectedMission.componentReward}
                </div>
              </div>
            </div>

            {/* Symptom Alert Box */}
            <div
              style={{
                padding: '10px 14px',
                background: 'rgba(255, 190, 11, 0.09)',
                border: '1px solid rgba(255, 190, 11, 0.45)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <WarningTriangleIcon size={20} style={{ color: '#ffbe0b', flexShrink: 0 }} />
              <div>
                <div className="font-mono" style={{ fontSize: '0.68rem', color: '#ffbe0b' }}>
                  REPORTED HARDWARE FAULT
                </div>
                <div style={{ fontSize: '0.88rem', color: '#fff3cf' }}>{inspectedMission.symptom}</div>
              </div>
            </div>

            <p style={{ margin: 0, fontSize: '0.94rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
              {inspectedMission.summary}
            </p>

            {/* Required Electronics Components */}
            <div>
              <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--cyan-bright)', marginBottom: '8px' }}>
                REQUIRED DIGITAL ELECTRONICS COMPONENTS
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {inspectedMission.componentsRequired.map((comp) => (
                  <span key={comp} className="tag-badge" style={{ padding: '4px 10px', fontSize: '0.74rem' }}>
                    <LogicGateIcon size={14} />
                    {comp}
                  </span>
                ))}
              </div>
            </div>

            {/* Objectives Checklist */}
            <div
              style={{
                padding: '12px 14px',
                background: 'rgba(2, 14, 22, 0.8)',
                border: '1px solid rgba(0, 229, 255, 0.25)',
              }}
            >
              <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--green-soft)', marginBottom: '8px' }}>
                REPAIR PROTOCOL OBJECTIVES
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {inspectedMission.objectives.map((obj, idx) => (
                  <li key={idx} style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                    <span className="font-mono" style={{ color: 'var(--cyan-bright)', marginRight: '6px' }}>
                      [0{idx + 1}]
                    </span>
                    {obj}
                  </li>
                ))}
              </ul>
            </div>

            {launchFeedback && (
              <div
                className="font-mono"
                style={{
                  padding: '10px 12px',
                  background: 'rgba(57, 255, 20, 0.12)',
                  border: '1px solid rgba(57, 255, 20, 0.5)',
                  color: 'var(--green-soft)',
                  fontSize: '0.78rem',
                }}
              >
                &gt; {launchFeedback}
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <CyberLoadingGauge percent={inspectedMission.id === gameState.activeMissionId ? 100 : 45} label="CIRCUIT BENCH" />

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <button
                  type="button"
                  className="cyber-btn cyber-btn--green"
                  onMouseEnter={() => sfx.playHover()}
                  onClick={() => {
                    sfx.playConfirm();
                    onSetActiveMission(inspectedMission.id);
                    setLaunchFeedback(`${inspectedMission.code} LOCKED AS ACTIVE BRIDGE DIRECTIVE.`);
                  }}
                >
                  {inspectedMission.id === gameState.activeMissionId
                    ? 'ACTIVE DIRECTIVE'
                    : 'SET ACTIVE MISSION'}
                </button>

                <button
                  type="button"
                  className="cyber-btn cyber-btn--primary"
                  onMouseEnter={() => sfx.playHover()}
                  onClick={() => {
                    sfx.playScan();
                    onSetActiveMission(inspectedMission.id);
                    setLaunchFeedback(
                      `DIAGNOSTIC BAY ARMED FOR ${inspectedMission.code}. DIGITAL LOGIC SIMULATOR ACTIVATES IN STAGE 3.`
                    );
                  }}
                >
                  INITIALIZE DIAGNOSTIC BAY
                </button>
              </div>
            </div>
          </div>
        </MetallicConsole>
      </div>

      <style>{`
        @media (max-width: 1080px) {
          .missions-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </main>
  );
}
