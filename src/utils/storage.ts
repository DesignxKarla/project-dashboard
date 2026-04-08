import type { BoardState } from '../types';

const STORAGE_KEY = 'project-dashboard';

const DEFAULT_CATEGORIES = [
  { id: 'now', name: 'Now' },
  { id: 'next', name: 'Next' },
  { id: 'not-now', name: 'Not Now' },
];

export function loadBoard(): BoardState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupt data
  }
  return {
    categories: DEFAULT_CATEGORIES,
    tasks: [],
    layouts: {},
  };
}

export function saveBoard(state: BoardState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
