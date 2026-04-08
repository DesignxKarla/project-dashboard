import { useState, useRef, useEffect } from 'react';
import { Rnd } from 'react-rnd';
import type { StickyNote as Note } from '../types';
import { DEFAULT_NOTE_COLORS } from '../utils/storage';
import styles from './StickyNote.module.css';

interface StickyNoteProps {
  note: Note;
  selected: boolean;
  onSelect: () => void;
  onUpdate: (id: string, updates: Partial<Note>) => void;
  onDelete: (id: string) => void;
  onBringToFront: (id: string) => void;
}

export function StickyNote({
  note,
  selected,
  onSelect,
  onUpdate,
  onDelete,
  onBringToFront,
}: StickyNoteProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(note.content);
  const [showColors, setShowColors] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editing && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [editing]);

  function save() {
    onUpdate(note.id, { content: draft });
    setEditing(false);
  }

  return (
    <Rnd
      size={{ width: note.size.width, height: note.size.height }}
      position={{ x: note.position.x, y: note.position.y }}
      minWidth={120}
      minHeight={120}
      bounds="parent"
      style={{ zIndex: note.z + 50 }}
      dragHandleClassName="note-drag-handle"
      onDragStart={() => {
        onSelect();
        onBringToFront(note.id);
      }}
      onDragStop={(_, d) => {
        onUpdate(note.id, { position: { x: d.x, y: d.y } });
      }}
      onResizeStop={(_e, _dir, ref, _delta, pos) => {
        onUpdate(note.id, {
          size: { width: ref.offsetWidth, height: ref.offsetHeight },
          position: { x: pos.x, y: pos.y },
        });
      }}
    >
      <div
        className={`${styles.note} ${selected ? styles.selected : ''} note-drag-handle`}
        style={{ background: note.color }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
          onBringToFront(note.id);
        }}
      >
        <div className={styles.actions}>
          <button
            className={styles.iconBtn}
            onClick={(e) => {
              e.stopPropagation();
              setShowColors(!showColors);
            }}
            title="Color"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="12" r="6" />
            </svg>
          </button>
          <button
            className={styles.iconBtn}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(note.id);
            }}
            title="Delete"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {showColors && (
          <div className={styles.colorPicker} onClick={(e) => e.stopPropagation()}>
            {DEFAULT_NOTE_COLORS.map((c) => (
              <button
                key={c}
                className={styles.swatch}
                style={{ background: c }}
                onClick={() => {
                  onUpdate(note.id, { color: c });
                  setShowColors(false);
                }}
              />
            ))}
          </div>
        )}

        {editing ? (
          <textarea
            ref={textareaRef}
            className={styles.textarea}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            onBlur={save}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setDraft(note.content);
                setEditing(false);
              }
            }}
          />
        ) : (
          <div
            className={styles.content}
            onDoubleClick={(e) => {
              e.stopPropagation();
              setEditing(true);
            }}
          >
            {note.content || (
              <span className={styles.placeholder}>Double-click to edit</span>
            )}
          </div>
        )}
      </div>
    </Rnd>
  );
}
