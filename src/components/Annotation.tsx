import { useState, useRef, useEffect } from 'react';
import { Rnd } from 'react-rnd';
import type { Annotation as AnnotationType } from '../types';
import styles from './Annotation.module.css';

interface AnnotationProps {
  annotation: AnnotationType;
  selected: boolean;
  onSelect: () => void;
  onUpdate: (id: string, updates: Partial<AnnotationType>) => void;
  onDelete: (id: string) => void;
  onBringToFront: (id: string) => void;
}

export function Annotation({
  annotation,
  selected,
  onSelect,
  onUpdate,
  onDelete,
  onBringToFront,
}: AnnotationProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(annotation.text);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  function save() {
    onUpdate(annotation.id, { text: draft.trim() || 'Annotation' });
    setEditing(false);
  }

  return (
    <Rnd
      position={{ x: annotation.position.x, y: annotation.position.y }}
      enableResizing={false}
      bounds="parent"
      style={{ zIndex: annotation.z + 200, width: 'auto', height: 'auto' }}
      dragHandleClassName="annotation-drag-handle"
      onDragStart={() => {
        onSelect();
        onBringToFront(annotation.id);
      }}
      onDragStop={(_, d) => {
        onUpdate(annotation.id, { position: { x: d.x, y: d.y } });
      }}
    >
      <div
        className={`${styles.annotation} ${selected ? styles.selected : ''} annotation-drag-handle`}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
          onBringToFront(annotation.id);
        }}
      >
        {editing ? (
          <input
            ref={inputRef}
            className={styles.input}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            onBlur={save}
            onKeyDown={(e) => {
              if (e.key === 'Enter') save();
              if (e.key === 'Escape') {
                setDraft(annotation.text);
                setEditing(false);
              }
            }}
          />
        ) : (
          <span
            className={styles.text}
            onDoubleClick={(e) => {
              e.stopPropagation();
              setEditing(true);
            }}
          >
            {annotation.text}
          </span>
        )}
        {selected && (
          <button
            className={styles.deleteBtn}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(annotation.id);
            }}
            title="Delete"
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>
    </Rnd>
  );
}
