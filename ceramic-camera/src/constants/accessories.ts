import type { Accessory } from '../types';

export const DEFAULT_ACCESSORIES: Accessory[] = [
  { id: 'star',    emoji: '⭐', label: 'Star',    active: false, position: { xPct: 10, yPct: 10 }, size: 48 },
  { id: 'sparkle', emoji: '✨', label: 'Sparkle', active: false, position: { xPct: 80, yPct: 12 }, size: 48 },
  { id: 'heart',   emoji: '❤️', label: 'Heart',   active: false, position: { xPct: 48, yPct: 5  }, size: 48 },
  { id: 'crown',   emoji: '👑', label: 'Crown',   active: false, position: { xPct: 48, yPct: 2  }, size: 52 },
  { id: 'rainbow', emoji: '🌈', label: 'Rainbow', active: false, position: { xPct: 12, yPct: 78 }, size: 52 },
  { id: 'balloon', emoji: '🎈', label: 'Balloon', active: false, position: { xPct: 82, yPct: 75 }, size: 48 },
];
