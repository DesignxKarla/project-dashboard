export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  project: string;
  createdAt: number;
  color: string;
  position: Position;
  size: Size;
  expanded: boolean;
  z: number;
}

export interface Category {
  id: string;
  title: string;
  position: Position;
  size: Size;
  color: string;
  fontFamily: string;
  z: number;
}

export interface StickyNote {
  id: string;
  content: string;
  position: Position;
  size: Size;
  color: string;
  z: number;
}

export interface Annotation {
  id: string;
  text: string;
  position: Position;
  z: number;
}

export interface BoardState {
  tasks: Task[];
  categories: Category[];
  notes: StickyNote[];
  annotations: Annotation[];
}

export type Tool = 'select' | 'task' | 'category' | 'note' | 'annotation';
