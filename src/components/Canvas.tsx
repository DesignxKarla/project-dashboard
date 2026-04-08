import { useState, useEffect, useRef, useCallback } from 'react';
import type {
  Task,
  Category,
  StickyNote as Note,
  Annotation as AnnotationT,
  Tool,
} from '../types';
import { TaskItem } from './TaskItem';
import { CategoryContainer } from './CategoryContainer';
import { StickyNote } from './StickyNote';
import { Annotation } from './Annotation';
import { Toolbar } from './Toolbar';
import {
  loadBoard,
  saveBoard,
  DEFAULT_TASK_COLORS,
  DEFAULT_CATEGORY_COLORS,
  DEFAULT_NOTE_COLORS,
  FONT_OPTIONS,
} from '../utils/storage';
import { uid } from '../utils/id';
import styles from './Canvas.module.css';

interface DrawState {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

export function Canvas() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [annotations, setAnnotations] = useState<AnnotationT[]>([]);
  const [activeTool, setActiveTool] = useState<Tool>('select');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawState, setDrawState] = useState<DrawState | null>(null);
  const [zCounter, setZCounter] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  // Load from localStorage
  useEffect(() => {
    const board = loadBoard();
    setTasks(board.tasks);
    setCategories(board.categories);
    setNotes(board.notes);
    setAnnotations(board.annotations);
    const maxZ = Math.max(
      0,
      ...board.tasks.map((t) => t.z),
      ...board.categories.map((c) => c.z),
      ...board.notes.map((n) => n.z),
      ...board.annotations.map((a) => a.z)
    );
    setZCounter(maxZ + 1);
    setLoaded(true);
  }, []);

  // Persist
  useEffect(() => {
    if (!loaded) return;
    saveBoard({ tasks, categories, notes, annotations });
  }, [tasks, categories, notes, annotations, loaded]);

  const nextZ = useCallback(() => {
    const z = zCounter;
    setZCounter((prev) => prev + 1);
    return z;
  }, [zCounter]);

  function bringToFront(id: string) {
    const z = nextZ();
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, z } : t)));
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, z } : c)));
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, z } : n)));
    setAnnotations((prev) => prev.map((a) => (a.id === id ? { ...a, z } : a)));
  }

  // --- Task ---
  function addTask() {
    const rect = canvasRef.current?.getBoundingClientRect();
    const cx = rect ? rect.width / 2 - 130 : 100;
    const cy = rect ? rect.height / 2 - 28 : 100;
    const task: Task = {
      id: uid(),
      title: 'New Task',
      description: '',
      project: '',
      createdAt: Date.now(),
      color: DEFAULT_TASK_COLORS[0],
      position: { x: cx, y: cy },
      size: { width: 260, height: 56 },
      expanded: false,
      z: nextZ(),
    };
    setTasks((prev) => [...prev, task]);
    setSelectedId(task.id);
  }

  function updateTask(id: string, updates: Partial<Task>) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (selectedId === id) setSelectedId(null);
  }

  // --- Category ---
  function addCategoryFromDraw(x: number, y: number, w: number, h: number) {
    const category: Category = {
      id: uid(),
      title: 'New Category',
      position: { x, y },
      size: { width: Math.max(200, w), height: Math.max(150, h) },
      color: DEFAULT_CATEGORY_COLORS[0],
      fontFamily: FONT_OPTIONS[0].value,
      z: nextZ(),
    };
    setCategories((prev) => [...prev, category]);
    setSelectedId(category.id);
  }

  function updateCategory(id: string, updates: Partial<Category>) {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  }

  function deleteCategory(id: string) {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    if (selectedId === id) setSelectedId(null);
  }

  // --- Note ---
  function addNote() {
    const rect = canvasRef.current?.getBoundingClientRect();
    const cx = rect ? rect.width / 2 - 90 : 120;
    const cy = rect ? rect.height / 2 - 90 : 120;
    const note: Note = {
      id: uid(),
      content: '',
      position: { x: cx, y: cy },
      size: { width: 180, height: 180 },
      color: DEFAULT_NOTE_COLORS[0],
      z: nextZ(),
    };
    setNotes((prev) => [...prev, note]);
    setSelectedId(note.id);
  }

  function updateNote(id: string, updates: Partial<Note>) {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...updates } : n)));
  }

  function deleteNote(id: string) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (selectedId === id) setSelectedId(null);
  }

  // --- Annotation ---
  function addAnnotation() {
    const rect = canvasRef.current?.getBoundingClientRect();
    const cx = rect ? rect.width / 2 - 50 : 140;
    const cy = rect ? rect.height / 2 : 140;
    const annotation: AnnotationT = {
      id: uid(),
      text: 'Annotation',
      position: { x: cx, y: cy },
      z: nextZ(),
    };
    setAnnotations((prev) => [...prev, annotation]);
    setSelectedId(annotation.id);
  }

  function updateAnnotation(id: string, updates: Partial<AnnotationT>) {
    setAnnotations((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
  }

  function deleteAnnotation(id: string) {
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
    if (selectedId === id) setSelectedId(null);
  }

  // --- Draw mode for categories ---
  function getCanvasCoords(e: React.PointerEvent) {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function handlePointerDown(e: React.PointerEvent) {
    if (activeTool !== 'category') {
      // Click on empty canvas → deselect
      if (e.target === canvasRef.current) {
        setSelectedId(null);
      }
      return;
    }
    const { x, y } = getCanvasCoords(e);
    setDrawState({ startX: x, startY: y, currentX: x, currentY: y });
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!drawState) return;
    const { x, y } = getCanvasCoords(e);
    setDrawState({ ...drawState, currentX: x, currentY: y });
  }

  function handlePointerUp(e: React.PointerEvent) {
    if (!drawState) return;
    const { x, y } = getCanvasCoords(e);
    const startX = Math.min(drawState.startX, x);
    const startY = Math.min(drawState.startY, y);
    const w = Math.abs(x - drawState.startX);
    const h = Math.abs(y - drawState.startY);
    if (w > 20 && h > 20) {
      addCategoryFromDraw(startX, startY, w, h);
    }
    setDrawState(null);
    setActiveTool('select');
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
  }

  // Render the draw preview rectangle
  const drawPreview = drawState
    ? {
        left: Math.min(drawState.startX, drawState.currentX),
        top: Math.min(drawState.startY, drawState.currentY),
        width: Math.abs(drawState.currentX - drawState.startX),
        height: Math.abs(drawState.currentY - drawState.startY),
      }
    : null;

  if (!loaded) return null;

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="6" fill="currentColor" />
            <rect x="7" y="7" width="7" height="7" rx="1.5" fill="var(--bg)" />
            <rect x="18" y="7" width="7" height="7" rx="1.5" fill="var(--text-tertiary)" />
            <rect x="7" y="18" width="7" height="7" rx="1.5" fill="var(--text-tertiary)" />
            <rect x="18" y="18" width="7" height="7" rx="1.5" fill="var(--bg)" />
          </svg>
          <h1>Dashboard</h1>
        </div>
        <div className={styles.hint}>
          {activeTool === 'category'
            ? 'Click and drag on the canvas to draw a category'
            : 'Drag items to move • Resize from corners • Double-click to edit'}
        </div>
      </header>

      <div
        ref={canvasRef}
        className={`${styles.canvas} ${activeTool === 'category' ? styles.drawMode : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {categories.map((category) => (
          <CategoryContainer
            key={category.id}
            category={category}
            selected={selectedId === category.id}
            onSelect={() => setSelectedId(category.id)}
            onUpdate={updateCategory}
            onDelete={deleteCategory}
            onBringToFront={bringToFront}
          />
        ))}

        {notes.map((note) => (
          <StickyNote
            key={note.id}
            note={note}
            selected={selectedId === note.id}
            onSelect={() => setSelectedId(note.id)}
            onUpdate={updateNote}
            onDelete={deleteNote}
            onBringToFront={bringToFront}
          />
        ))}

        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            selected={selectedId === task.id}
            onSelect={() => setSelectedId(task.id)}
            onUpdate={updateTask}
            onDelete={deleteTask}
            onBringToFront={bringToFront}
          />
        ))}

        {annotations.map((annotation) => (
          <Annotation
            key={annotation.id}
            annotation={annotation}
            selected={selectedId === annotation.id}
            onSelect={() => setSelectedId(annotation.id)}
            onUpdate={updateAnnotation}
            onDelete={deleteAnnotation}
            onBringToFront={bringToFront}
          />
        ))}

        {drawPreview && (
          <div
            className={styles.drawPreview}
            style={{
              left: drawPreview.left,
              top: drawPreview.top,
              width: drawPreview.width,
              height: drawPreview.height,
            }}
          />
        )}
      </div>

      <Toolbar
        activeTool={activeTool}
        onSelectTool={setActiveTool}
        onAddTask={addTask}
        onAddNote={addNote}
        onAddAnnotation={addAnnotation}
      />
    </div>
  );
}
