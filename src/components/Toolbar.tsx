import type { Tool } from '../types';
import styles from './Toolbar.module.css';

interface ToolbarProps {
  activeTool: Tool;
  onSelectTool: (tool: Tool) => void;
  onAddTask: () => void;
  onAddNote: () => void;
  onAddAnnotation: () => void;
}

export function Toolbar({
  activeTool,
  onSelectTool,
  onAddTask,
  onAddNote,
  onAddAnnotation,
}: ToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <button
        className={`${styles.tool} ${activeTool === 'select' ? styles.active : ''}`}
        onClick={() => onSelectTool('select')}
        title="Select"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
        </svg>
      </button>

      <div className={styles.divider} />

      <button
        className={styles.tool}
        onClick={() => {
          onAddTask();
          onSelectTool('select');
        }}
        title="Add Task"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <line x1="8" y1="10" x2="16" y2="10" />
          <line x1="8" y1="14" x2="13" y2="14" />
        </svg>
        <span className={styles.label}>Task</span>
      </button>

      <button
        className={`${styles.tool} ${activeTool === 'category' ? styles.active : ''}`}
        onClick={() => onSelectTool(activeTool === 'category' ? 'select' : 'category')}
        title="Draw Category"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" strokeDasharray="3 3" />
        </svg>
        <span className={styles.label}>Category</span>
      </button>

      <button
        className={styles.tool}
        onClick={() => {
          onAddNote();
          onSelectTool('select');
        }}
        title="Add Note"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        <span className={styles.label}>Note</span>
      </button>

      <button
        className={styles.tool}
        onClick={() => {
          onAddAnnotation();
          onSelectTool('select');
        }}
        title="Add Annotation"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="4 7 4 4 20 4 20 7" />
          <line x1="9" y1="20" x2="15" y2="20" />
          <line x1="12" y1="4" x2="12" y2="20" />
        </svg>
        <span className={styles.label}>Annotation</span>
      </button>
    </div>
  );
}
