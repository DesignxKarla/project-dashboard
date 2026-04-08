export interface Task {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  createdAt: number;
}

export interface Category {
  id: string;
  name: string;
}

import type { ResponsiveLayouts } from 'react-grid-layout';

export interface BoardState {
  categories: Category[];
  tasks: Task[];
  layouts: ResponsiveLayouts;
}
