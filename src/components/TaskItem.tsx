import { useState, useRef, useEffect } from 'react';
import { Rnd } from 'react-rnd';
import type { Task } from '../types';
import { DEFAULT_TASK_COLORS } from '../utils/storage';
import styles from './TaskItem.module.css';

interface TaskItemProps {
  task: Task;
  selected: boolean;
  onSelect: () => void;
  onUpdate: (id: string, updates: Partial<Task>) => void;
  onDelete: (id: string) => void;
  onBringToFront: (id: string) => void;
}

const COLLAPSED_HEIGHT = 56;
const EXPANDED_MIN_HEIGHT = 220;

export function TaskItem({
  task,
  selected,
  onSelect,
  onUpdate,
  onDelete,
  onBringToFront,
}: TaskItemProps) {
  const [editing, setEditing] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [customColor, setCustomColor] = useState('');
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftDescription, setDraftDescription] = useState(task.description);
  const [draftProject, setDraftProject] = useState(task.project);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing && titleRef.current) {
      titleRef.current.focus();
      titleRef.current.select();
    }
  }, [editing]);

  function saveEdits() {
    onUpdate(task.id, {
      title: draftTitle.trim() || 'Untitled',
      description: draftDescription,
      project: draftProject,
    });
    setEditing(false);
  }

  function toggleExpand(e: React.MouseEvent) {
    e.stopPropagation();
    const newExpanded = !task.expanded;
    onUpdate(task.id, {
      expanded: newExpanded,
      size: {
        width: task.size.width,
        height: newExpanded ? Math.max(task.size.height, EXPANDED_MIN_HEIGHT) : COLLAPSED_HEIGHT,
      },
    });
  }

  function formatDate(ts: number) {
    return new Date(ts).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  return (
    <Rnd
      size={{ width: task.size.width, height: task.size.height }}
      position={{ x: task.position.x, y: task.position.y }}
      minWidth={180}
      minHeight={task.expanded ? EXPANDED_MIN_HEIGHT : COLLAPSED_HEIGHT}
      bounds="parent"
      style={{ zIndex: task.z + 100 }}
      dragHandleClassName="task-drag-handle"
      onDragStart={() => {
        onSelect();
        onBringToFront(task.id);
      }}
      onDragStop={(_, d) => {
        onUpdate(task.id, { position: { x: d.x, y: d.y } });
      }}
      onResizeStart={() => {
        onSelect();
        onBringToFront(task.id);
      }}
      onResizeStop={(_e, _dir, ref, _delta, pos) => {
        onUpdate(task.id, {
          size: { width: ref.offsetWidth, height: ref.offsetHeight },
          position: { x: pos.x, y: pos.y },
        });
      }}
    >
      <div
        className={`${styles.task} ${selected ? styles.selected : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
          onBringToFront(task.id);
        }}
      >
        <div className={styles.colorBar} style={{ background: task.color }} />
        <div className={`${styles.header} task-drag-handle`}>
          <button
            className={styles.expandBtn}
            onClick={toggleExpand}
            title={task.expanded ? 'Collapse' : 'Expand'}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                transform: task.expanded ? 'rotate(90deg)' : 'rotate(0deg)',
                transition: 'transform 150ms ease',
              }}
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
          {editing ? (
            <input
              ref={titleRef}
              className={styles.titleInput}
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveEdits();
                if (e.key === 'Escape') {
                  setDraftTitle(task.title);
                  setEditing(false);
                }
              }}
            />
          ) : (
            <span
              className={styles.title}
              onDoubleClick={(e) => {
                e.stopPropagation();
                setEditing(true);
              }}
            >
              {task.title}
            </span>
          )}
          <div className={styles.headerActions}>
            <button
              className={styles.iconBtn}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
              title="Delete"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {task.expanded && (
          <div className={styles.body}>
            {editing ? (
              <>
                <label className={styles.fieldLabel}>Description</label>
                <textarea
                  className={styles.descTextarea}
                  value={draftDescription}
                  onChange={(e) => setDraftDescription(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  placeholder="Add a description..."
                  rows={3}
                />
                <label className={styles.fieldLabel}>Project</label>
                <input
                  className={styles.projectInput}
                  value={draftProject}
                  onChange={(e) => setDraftProject(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  placeholder="Project name"
                />
                <div className={styles.editActions}>
                  <button className={styles.saveBtn} onClick={saveEdits}>
                    Save
                  </button>
                  <button
                    className={styles.cancelBtn}
                    onClick={() => {
                      setDraftTitle(task.title);
                      setDraftDescription(task.description);
                      setDraftProject(task.project);
                      setEditing(false);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <div onDoubleClick={() => setEditing(true)}>
                {task.description && (
                  <p className={styles.description}>{task.description}</p>
                )}
                {!task.description && (
                  <p className={styles.placeholder}>Double-click to add details</p>
                )}
                <div className={styles.metaRow}>
                  {task.project && (
                    <span className={styles.metaItem}>
                      <span className={styles.metaLabel}>Project</span>
                      <span className={styles.metaValue}>{task.project}</span>
                    </span>
                  )}
                  <span className={styles.metaItem}>
                    <span className={styles.metaLabel}>Added</span>
                    <span className={styles.metaValue}>{formatDate(task.createdAt)}</span>
                  </span>
                </div>
              </div>
            )}

            <div className={styles.colorRow}>
              <span className={styles.fieldLabel}>Label</span>
              <div className={styles.colorSwatches}>
                {DEFAULT_TASK_COLORS.map((c) => (
                  <button
                    key={c}
                    className={`${styles.swatch} ${task.color === c ? styles.swatchActive : ''}`}
                    style={{ background: c }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdate(task.id, { color: c });
                    }}
                  />
                ))}
                <button
                  className={styles.swatchAdd}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowColorPicker(!showColorPicker);
                  }}
                  title="Add custom color"
                >
                  +
                </button>
              </div>
              {showColorPicker && (
                <div className={styles.customColorRow} onClick={(e) => e.stopPropagation()}>
                  <input
                    type="color"
                    value={customColor || task.color}
                    onChange={(e) => setCustomColor(e.target.value)}
                    className={styles.colorInput}
                  />
                  <button
                    className={styles.applyBtn}
                    onClick={() => {
                      if (customColor) {
                        onUpdate(task.id, { color: customColor });
                      }
                      setShowColorPicker(false);
                    }}
                  >
                    Apply
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Rnd>
  );
}
