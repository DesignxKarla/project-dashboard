import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CameraSettings } from '../types';
import { DEFAULT_PHRASES } from '../constants/phrases';
import { DEFAULT_ACCESSORIES } from '../constants/accessories';

const STORAGE_KEY = 'ceramic-camera-v1';

const DEFAULT_SETTINGS: CameraSettings = {
  apiKey: '',
  detectionIntervalMs: 3500,
  environmentId: 'none',
  accessories: DEFAULT_ACCESSORIES,
  phrases: DEFAULT_PHRASES,
};

export async function loadCameraSettings(): Promise<CameraSettings> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CameraSettings>;
      return {
        apiKey: parsed.apiKey ?? '',
        detectionIntervalMs: parsed.detectionIntervalMs ?? 3500,
        environmentId: parsed.environmentId ?? 'none',
        accessories: parsed.accessories ?? DEFAULT_ACCESSORIES,
        phrases: parsed.phrases ?? DEFAULT_PHRASES,
      };
    }
  } catch {
    // ignore parse errors
  }
  return { ...DEFAULT_SETTINGS, accessories: [...DEFAULT_ACCESSORIES], phrases: [...DEFAULT_PHRASES] };
}

export async function saveCameraSettings(settings: CameraSettings): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}
