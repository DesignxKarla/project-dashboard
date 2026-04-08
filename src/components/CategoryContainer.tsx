import { useState, useRef, useEffect } from 'react';
import { Rnd } from 'react-rnd';
import type { Category } from '../types';
import { DEFAULT_CATEGORY_COLORS, FONT_OPTIONS } from '../utils/storage';
import styles from './CategoryContainer.module.css';

interface CategoryContainerProps {
  category: Category;
  selected: boolean;
  onSelect: () => void;
  onUpdate: (id: string, updates: Partial<Category>) => void;
  onDelete: (id: string) => void;
  onBringToFront: (id: string) => void;
}

export function CategoryContainer({
  category,
  selected,
  onSelect,
  onUpdate,
  onDelete,
  onBringToFront,
}: CategoryContainerProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(category.title);
  const [showSettings, setShowSettings] = useState(false);
  const [customColor, setCustomColor] = useState('');
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingTitle && titleRef.current) {
      titleRef.current.focus();
      titleRef.current.select();
    }
  }, [editingTitle]);

  function saveTitle() {
    onUpdate(category.id, { title: draftTitle.trim() || 'Untitled' });
    setEditingTitle(false);
  }

  return (
    <Rnd
      size={{ width: category.size.width, height: category.size.height }}
      position={{ x: category.position.x, y: category.position.y }}
      minWidth={200}
      minHeight={150}
      bounds="parent"
      style={{ zIndex: category.z + 1 }}
      dragHandleClassName="category-drag-handle"
      onDragStart={() => {
        onSelect();
        onBringToFront(category.id);
      }}
      onDragStop={(_, d) => {
        onUpdate(category.id, { position: { x: d.x, y: d.y } });
      }}
      onResizeStart={() => {
        onSelect();
        onBringToFront(category.id);
      }}
      onResizeStop={(_e, _dir, ref, _delta, pos) => {
        onUpdate(category.id, {
          size: { width: ref.offsetWidth, height: ref.offsetHeight },
          position: { x: pos.x, y: pos.y },
        });
      }}
    >
      <div
        className={`${styles.container} ${selected ? styles.selected : ''}`}
        style={{
          background: category.color,
          borderColor: selected ? 'var(--border-active)' : `${category.color}cc`,
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <div className={`${styles.header} category-drag-handle`}>
          {editingTitle ? (
            <input
              ref={titleRef}
              className={styles.titleInput}
              value={draftTitle}
              style={{ fontFamily: category.fontFamily }}
              onChange={(e) => setDraftTitle(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onBlur={saveTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveTitle();
                if (e.key === 'Escape') {
                  setDraftTitle(category.title);
                  setEditingTitle(false);
                }
              }}
            />
          ) : (
            <h3
              className={styles.title}
              style={{ fontFamily: category.fontFamily }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                setEditingTitle(true);
              }}
            >
              {category.title}
            </h3>
          )}
          <div className={styles.headerActions}>
            <button
              className={styles.iconBtn}
              onClick={(e) => {
                e.stopPropagation();
                setShowSettings(!showSettings);
              }}
              title="Settings"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>
            <button
              className={styles.iconBtn}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(category.id);
              }}
              title="Delete"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {showSettings && (
          <div className={styles.settings} onClick={(e) => e.stopPropagation()}>
            <div className={styles.settingGroup}>
              <label className={styles.settingLabel}>Color</label>
              <div className={styles.swatches}>
                {DEFAULT_CATEGORY_COLORS.map((c) => (
                  <button
                    key={c}
                    className={`${styles.swatch} ${category.color === c ? styles.swatchActive : ''}`}
                    style={{ background: c }}
                    onClick={() => onUpdate(category.id, { color: c })}
                  />
                ))}
                <input
                  type="color"
                  value={customColor || category.color}
                  className={styles.colorInput}
                  onChange={(e) => {
                    setCustomColor(e.target.value);
                    onUpdate(category.id, { color: e.target.value });
                  }}
                />
              </div>
            </div>
            <div className={styles.settingGroup}>
              <label className={styles.settingLabel}>Font</label>
              <select
                className={styles.fontSelect}
                value={category.fontFamily}
                onChange={(e) => onUpdate(category.id, { fontFamily: e.target.value })}
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
    </Rnd>
  );
}
