export type EnvironmentThemeId =
  | 'none'
  | 'forest'
  | 'sunset'
  | 'ocean'
  | 'starfield'
  | 'cozy'
  | 'candyland';

export interface EnvironmentTheme {
  id: EnvironmentThemeId;
  label: string;
  emoji: string;
  colors: [string, string];
}

export interface Accessory {
  id: string;
  emoji: string;
  label: string;
  active: boolean;
  position: { xPct: number; yPct: number };
  size: number;
}

export type DetectionStatus = 'idle' | 'detecting' | 'detected' | 'error' | 'no-key';

export interface DetectionState {
  status: DetectionStatus;
  phrase: string | null;
  errorMessage: string | null;
}

export interface CameraSettings {
  apiKey: string;
  detectionIntervalMs: number;
  environmentId: EnvironmentThemeId;
  accessories: Accessory[];
  phrases: string[];
}
