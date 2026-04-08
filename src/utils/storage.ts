import type { BoardState } from '../types';

const STORAGE_KEY = 'project-dashboard-v2';

export const DEFAULT_TASK_COLORS = [
  '#71717a', // gray
  '#3b82f6', // blue
  '#10b981', // green
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // violet
  '#ec4899', // pink
];

export const DEFAULT_CATEGORY_COLORS = [
  '#fef3c7', // yellow
  '#dbeafe', // blue
  '#dcfce7', // green
  '#fce7f3', // pink
  '#ede9fe', // violet
  '#fee2e2', // red
  '#f3f4f6', // gray
];

export const DEFAULT_NOTE_COLORS = [
  '#fef08a', // yellow
  '#bbf7d0', // green
  '#bfdbfe', // blue
  '#fbcfe8', // pink
  '#e9d5ff', // violet
];

export const FONT_OPTIONS = [
  { value: "'Inter', sans-serif", label: 'Inter' },
  { value: "'Georgia', serif", label: 'Georgia' },
  { value: "'Courier New', monospace", label: 'Mono' },
  { value: "'Comic Sans MS', cursive", label: 'Casual' },
];

const EMPTY_STATE: BoardState = {
  tasks: [],
  categories: [],
  notes: [],
  annotations: [],
};

export function loadBoard(): BoardState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        tasks: parsed.tasks || [],
        categories: parsed.categories || [],
        notes: parsed.notes || [],
        annotations: parsed.annotations || [],
      };
    }
  } catch {
    // ignore
  }
  return EMPTY_STATE;
}

export function saveBoard(state: BoardState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
