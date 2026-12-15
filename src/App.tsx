import { useEffect, useState } from 'react';
import { SpaceshipDashboard } from './components/Dashboard/SpaceshipDashboard';
import { SpaceBackground } from './components/HUD/SpaceBackground';
import { TopCommandBar } from './components/HUD/TopCommandBar';
import { MainMenu } from './components/MainMenu/MainMenu';
import { MissionControlScreen } from './components/MissionControl/MissionControlScreen';
import { NavigationScreen } from './components/Navigation/NavigationScreen';
import { SettingsScreen } from './components/Settings/SettingsScreen';
import { INITIAL_GAME_STATE } from './data/gameData';
import type { CelestialBody, GameSettings, GameState, ScreenId } from './types/game';
import { sfx } from './utils/audio';

const STORAGE_KEY = 'space-explorer-stage1-state';

function loadInitialState(): GameState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_GAME_STATE;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return {
      ...INITIAL_GAME_STATE,
      ...parsed,
      telemetry: {
        ...INITIAL_GAME_STATE.telemetry,
        ...(parsed.telemetry ?? {}),
      },
      settings: {
        ...INITIAL_GAME_STATE.settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return INITIAL_GAME_STATE;
  }
}

export function App() {
  const [gameState, setGameState] = useState<GameState>(loadInitialState);

  useEffect(() => {
    sfx.configure(gameState.settings.audioEnabled, gameState.settings.sfxVolume);
  }, [gameState.settings.audioEnabled, gameState.settings.sfxVolume]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    } catch {
      // Ignore quota or storage restriction errors
    }
  }, [gameState]);

  const handleNavigate = (screen: ScreenId) => {
    setGameState((prev) => ({
      ...prev,
      activeScreen: screen,
    }));
  };

  const handleStartNew = () => {
    setGameState({
      ...INITIAL_GAME_STATE,
      settings: gameState.settings,
      hasStarted: true,
      activeScreen: 'dashboard',
    });
  };

  const handleContinue = () => {
    setGameState((prev) => ({
      ...prev,
      hasStarted: true,
      activeScreen: 'dashboard',
    }));
  };

  const handleSelectBody = (bodyId: string) => {
    setGameState((prev) => ({
      ...prev,
      selectedBodyId: bodyId,
    }));
  };

  const handleJumpToBody = (body: CelestialBody) => {
    setGameState((prev) => ({
      ...prev,
      telemetry: {
        ...prev.telemetry,
        fuel: Math.max(0, prev.telemetry.fuel - body.fuelCost),
        coordinates: body.coords,
      },
    }));
  };

  const handleSetActiveMission = (missionId: string) => {
    setGameState((prev) => ({
      ...prev,
      activeMissionId: missionId,
      missions: prev.missions.map((m) =>
        m.id === missionId
          ? { ...m, status: m.status === 'completed' ? 'completed' : 'active' }
          : m.status === 'active'
            ? { ...m, status: 'available' }
            : m
      ),
    }));
  };

  const handleUpdateSettings = (partial: Partial<GameSettings>) => {
    setGameState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
      },
    }));
  };

  const handleToggleAudio = () => {
    setGameState((prev) => {
      const nextAudio = !prev.settings.audioEnabled;
      sfx.configure(nextAudio, prev.settings.sfxVolume);
      if (nextAudio) sfx.playConfirm();
      return {
        ...prev,
        settings: {
          ...prev.settings,
          audioEnabled: nextAudio,
        },
      };
    });
  };

  const handleResetProgress = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    setGameState((prev) => ({
      ...INITIAL_GAME_STATE,
      settings: prev.settings,
      activeScreen: 'settings',
    }));
  };

  return (
    <div
      className="app-shell"
      data-hud-profile={gameState.settings.hudProfile}
      data-glow={gameState.settings.glowIntensity}
      data-animations={String(gameState.settings.animationsEnabled)}
    >
      <SpaceBackground animated={gameState.settings.animationsEnabled} />
      <div className="tactical-grid-bg" aria-hidden="true" />
      {gameState.settings.scanlinesEnabled && <div className="scanlines-overlay" aria-hidden="true" />}

      <div className="app-content">
        {gameState.activeScreen !== 'menu' && (
          <TopCommandBar
            activeScreen={gameState.activeScreen}
            telemetry={gameState.telemetry}
            warningCount={gameState.warnings.length}
            audioEnabled={gameState.settings.audioEnabled}
            onNavigate={handleNavigate}
            onToggleAudio={handleToggleAudio}
          />
        )}

        {gameState.activeScreen === 'menu' && (
          <MainMenu
            gameState={gameState}
            onStartNew={handleStartNew}
            onContinue={handleContinue}
            onNavigate={handleNavigate}
          />
        )}

        {gameState.activeScreen === 'dashboard' && (
          <SpaceshipDashboard
            gameState={gameState}
            onNavigate={handleNavigate}
            onSelectBody={handleSelectBody}
            onSelectMission={handleSetActiveMission}
          />
        )}

        {gameState.activeScreen === 'navigation' && (
          <NavigationScreen
            gameState={gameState}
            onSelectBody={handleSelectBody}
            onJumpToBody={handleJumpToBody}
          />
        )}

        {gameState.activeScreen === 'missions' && (
          <MissionControlScreen
            gameState={gameState}
            onSetActiveMission={handleSetActiveMission}
          />
        )}

        {gameState.activeScreen === 'settings' && (
          <SettingsScreen
            settings={gameState.settings}
            onUpdateSettings={handleUpdateSettings}
            onResetProgress={handleResetProgress}
          />
        )}
      </div>
    </div>
  );
}

export default App;
