export type ScreenId = 'pilot' | 'duel' | 'ship' | 'campaigns' | 'menu' | 'dashboard' | 'navigation' | 'rankings' | 'analog' | 'control' | 'network' | 'missions' | 'settings';

export type SubsystemId =
  | 'power'
  | 'navigation'
  | 'comms'
  | 'sensors'
  | 'engine'
  | 'memory'
  | 'airlock';

export type AlertSeverity = 'warning' | 'critical' | 'nominal';

export type MissionDifficulty = 'CADET' | 'ENGINEER' | 'ARCHITECT' | 'COMMANDER';

export type MissionStatus = 'available' | 'active' | 'completed';

export type HudColorProfile = 'cyber-cyan' | 'phosphor-green' | 'amber-tactical';

export interface Coordinates {
  x: number;
  y: number;
  z: number;
  sector: string;
}

export interface ShipTelemetry {
  hull: number;
  fuel: number;
  oxygen: number;
  power: number;
  engineOutput: number;
  engineStatus: 'NOMINAL' | 'DEGRADED' | 'OVERLOAD' | 'OFFLINE';
  coordinates: Coordinates;
  xp: number;
  rank: string;
  credits: number;
}

export interface SubsystemNode {
  id: SubsystemId;
  name: string;
  code: string;
  integrity: number;
  status: 'ONLINE' | 'FAULT' | 'CRITICAL';
  summary: string;
  logicTopic: string;
  hotspotX: number;
  hotspotY: number;
}

export interface WarningNotification {
  id: string;
  timestamp: string;
  code: string;
  title: string;
  detail: string;
  severity: AlertSeverity;
  subsystem: SubsystemId;
  relatedMissionId?: string;
}

export interface Mission {
  id: string;
  code: string;
  title: string;
  subsystem: SubsystemId;
  difficulty: string;
  electronicsTopic: string;
  componentsRequired: string[];
  xpReward: number;
  componentReward: string;
  estimatedMinutes: number;
  status: MissionStatus;
  region: string;
  summary: string;
  symptom: string;
  objectives: string[];
}

export type CelestialType = 'planet' | 'station' | 'asteroid' | 'anomaly';

export interface CelestialBody {
  id: string;
  name: string;
  designation: string;
  type: CelestialType;
  regionId: string;
  x: number;
  y: number;
  coords: Coordinates;
  threatLevel: 'SAFE' | 'CAUTION' | 'HAZARD';
  fuelCost: number;
  unlocked: boolean;
  hasEmergency: boolean;
  description: string;
  signalStrength: number;
  resources: string[];
}

export interface SpaceRegion {
  id: string;
  name: string;
  code: string;
  color: string;
  description: string;
  unlocked: boolean;
}

export interface GameSettings {
  quality: 'High Quality' | 'Balanced' | 'Performance';
  audioEnabled: boolean;
  dialogueLevel:number; musicLevel:number; effectsLevel:number;
  dialogue:boolean;
  music:boolean;
  effects:boolean;
  sfxVolume: number;
  scanlinesEnabled: boolean;
  glowIntensity: 'standard' | 'overdrive';
  hudProfile: HudColorProfile;
  animationsEnabled: boolean;
}

export interface GameState {
  hasStarted: boolean;
  activeScreen: ScreenId;
  telemetry: ShipTelemetry;
  subsystems: SubsystemNode[];
  warnings: WarningNotification[];
  missions: Mission[];
  activeMissionId: string;
  selectedBodyId: string;
  settings: GameSettings;
}
