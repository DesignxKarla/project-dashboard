import { useState, useRef, useEffect } from 'react';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import type { Task, Category } from '../types';
import { TaskCard } from './TaskCard';
import styles from './CategoryPanel.module.css';

interface CategoryPanelProps {
  category: Category;
  tasks: Task[];
  onAddTask: (categoryId: string, title: string) => void;
  onUpdateTask: (id: string, updates: Partial<Pick<Task, 'title' | 'description'>>) => void;
  onDeleteTask: (id: string) => void;
  onRenameCategory: (id: string, name: string) => void;
  onDeleteCategory: (id: string) => void;
}

export function CategoryPanel({
  category,
  tasks,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onRenameCategory,
  onDeleteCategory,
}: CategoryPanelProps) {
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [categoryName, setCategoryName] = useState(category.name);
  const [showMenu, setShowMenu] = useState(false);
  const addInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const { setNodeRef, isOver } = useDroppable({ id: category.id });

  useEffect(() => {
    if (adding && addInputRef.current) {
      addInputRef.current.focus();
    }
  }, [adding]);

  useEffect(() => {
    if (editingName && nameInputRef.current) {
      nameInputRef.current.focus();
      nameInputRef.current.select();
    }
  }, [editingName]);

  function handleAdd() {
    const trimmed = newTitle.trim();
    if (trimmed) {
      onAddTask(category.id, trimmed);
      setNewTitle('');
    }
    setAdding(false);
  }

  function handleSaveName() {
    const trimmed = categoryName.trim();
    if (trimmed && trimmed !== category.name) {
      onRenameCategory(category.id, trimmed);
    } else {
      setCategoryName(category.name);
    }
    setEditingName(false);
  }

  return (
    <div className={`${styles.panel} ${isOver ? styles.panelOver : ''}`}>
      <div className={styles.header}>
        {editingName ? (
          <input
            ref={nameInputRef}
            className={styles.nameInput}
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            onBlur={handleSaveName}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSaveName();
              if (e.key === 'Escape') {
                setCategoryName(category.name);
                setEditingName(false);
              }
            }}
          />
        ) : (
          <h3 className={styles.name} onDoubleClick={() => setEditingName(true)}>
            {category.name}
            <span className={styles.count}>{tasks.length}</span>
          </h3>
        )}
        <div className={styles.headerActions}>
          <button
            className={styles.menuBtn}
            onClick={() => setShowMenu(!showMenu)}
            title="Options"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="5" r="1.5" />
              <circle cx="12" cy="12" r="1.5" />
              <circle cx="12" cy="19" r="1.5" />
            </svg>
          </button>
          {showMenu && (
            <div className={styles.menu}>
              <button
                className={styles.menuItem}
                onClick={() => {
                  setShowMenu(false);
                  setEditingName(true);
                }}
              >
                Rename
              </button>
              <button
                className={`${styles.menuItem} ${styles.menuItemDanger}`}
                onClick={() => {
                  setShowMenu(false);
                  onDeleteCategory(category.id);
                }}
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <div ref={setNodeRef} className={styles.taskList}>
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onUpdate={onUpdateTask}
              onDelete={onDeleteTask}
            />
          ))}
        </SortableContext>

        {adding ? (
          <div className={styles.addForm}>
            <input
              ref={addInputRef}
              className={styles.addInput}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Task title..."
              onBlur={handleAdd}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAdd();
                if (e.key === 'Escape') {
                  setNewTitle('');
                  setAdding(false);
                }
              }}
            />
          </div>
        ) : (
          <button className={styles.addBtn} onClick={() => setAdding(true)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add item
          </button>
        )}
      </div>
    </div>
  );
}
