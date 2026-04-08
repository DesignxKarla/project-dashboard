import { useState, useCallback, useEffect } from 'react';
import {
  ResponsiveGridLayout,
  useContainerWidth,
  noCompactor,
  type Layout,
  type LayoutItem,
  type ResponsiveLayouts,
} from 'react-grid-layout';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import type { Task, Category } from '../types';
import { CategoryPanel } from './CategoryPanel';
import { TaskCard } from './TaskCard';
import { uid } from '../utils/id';
import { loadBoard, saveBoard } from '../utils/storage';
import { Header } from './Header';
import 'react-grid-layout/css/styles.css';

function buildDefaultLayouts(categories: Category[]): ResponsiveLayouts {
  const cols = Math.min(categories.length, 3);
  return {
    lg: categories.map((cat, i) => ({
      i: cat.id,
      x: (i % cols) * 4,
      y: Math.floor(i / cols) * 4,
      w: 4,
      h: 6,
      minW: 2,
      minH: 3,
    })),
  };
}

export function Dashboard() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [layouts, setLayouts] = useState<ResponsiveLayouts>({});
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [loaded, setLoaded] = useState(false);

  const { width, containerRef, mounted } = useContainerWidth();

  // Load from localStorage
  useEffect(() => {
    const board = loadBoard();
    setCategories(board.categories);
    setTasks(board.tasks);
    const savedLayouts = board.layouts as ResponsiveLayouts;
    setLayouts(
      Object.keys(savedLayouts).length > 0
        ? savedLayouts
        : buildDefaultLayouts(board.categories)
    );
    setLoaded(true);
  }, []);

  // Persist on changes
  useEffect(() => {
    if (!loaded) return;
    saveBoard({ categories, tasks, layouts });
  }, [categories, tasks, layouts, loaded]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const getTasksForCategory = useCallback(
    (categoryId: string) => tasks.filter((t) => t.categoryId === categoryId),
    [tasks]
  );

  // --- Category operations ---
  function addCategory() {
    const id = uid();
    const newCat: Category = { id, name: 'New Category' };
    setCategories((prev) => [...prev, newCat]);
    setLayouts((prev) => {
      const lgLayout: LayoutItem[] = [...(prev.lg || [])];
      const maxY = lgLayout.reduce(
        (max, item) => Math.max(max, item.y + item.h),
        0
      );
      return {
        ...prev,
        lg: [
          ...lgLayout,
          { i: id, x: 0, y: maxY, w: 4, h: 6, minW: 2, minH: 3 },
        ],
      };
    });
  }

  function renameCategory(id: string, name: string) {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, name } : c))
    );
  }

  function deleteCategory(id: string) {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setTasks((prev) => prev.filter((t) => t.categoryId !== id));
    setLayouts((prev) => ({
      ...prev,
      lg: [...(prev.lg || [])].filter((item) => item.i !== id),
    }));
  }

  // --- Task operations ---
  function addTask(categoryId: string, title: string) {
    const task: Task = {
      id: uid(),
      title,
      description: '',
      categoryId,
      createdAt: Date.now(),
    };
    setTasks((prev) => [...prev, task]);
  }

  function updateTask(
    id: string,
    updates: Partial<Pick<Task, 'title' | 'description'>>
  ) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  // --- dnd-kit handlers ---
  function findCategoryOfTask(taskId: string): string | undefined {
    return tasks.find((t) => t.id === taskId)?.categoryId;
  }

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((t) => t.id === event.active.id);
    if (task) setActiveTask(task);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeCat = findCategoryOfTask(activeId);
    const overCat = findCategoryOfTask(overId) || overId;

    if (activeCat && overCat && activeCat !== overCat) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === activeId ? { ...t, categoryId: overCat } : t
        )
      );
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveTask(null);

    if (!over || active.id === over.id) return;

    const activeId = active.id as string;
    const overId = over.id as string;
    const activeCat = findCategoryOfTask(activeId);
    const overCat = findCategoryOfTask(overId);

    if (activeCat && overCat && activeCat === overCat) {
      const catTasks = tasks
        .filter((t) => t.categoryId === activeCat)
        .map((t) => t.id);
      const oldIndex = catTasks.indexOf(activeId);
      const newIndex = catTasks.indexOf(overId);
      if (oldIndex !== -1 && newIndex !== -1) {
        const reordered = arrayMove(catTasks, oldIndex, newIndex);
        setTasks((prev) => {
          const otherTasks = prev.filter((t) => t.categoryId !== activeCat);
          const catTaskObjs = prev.filter((t) => t.categoryId === activeCat);
          const sorted = reordered.map(
            (id) => catTaskObjs.find((t) => t.id === id)!
          );
          return [...otherTasks, ...sorted];
        });
      }
    }
  }

  function handleLayoutChange(_layout: Layout, allLayouts: ResponsiveLayouts) {
    setLayouts(allLayouts);
  }

  if (!loaded) return null;

  return (
    <div>
      <Header onAddCategory={addCategory} />
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div ref={containerRef} style={{ padding: '20px 16px' }}>
          {mounted && (
            <ResponsiveGridLayout
              width={width}
              layouts={layouts}
              breakpoints={{ lg: 0 }}
              cols={{ lg: 12 }}
              rowHeight={48}
              onLayoutChange={handleLayoutChange}
              dragConfig={{ handle: '.react-grid-draghandle' }}
              resizeConfig={{ enabled: true }}
              compactor={noCompactor}
              margin={[16, 16]}
            >
              {categories.map((category) => (
                <div key={category.id} className="react-grid-draghandle">
                  <CategoryPanel
                    category={category}
                    tasks={getTasksForCategory(category.id)}
                    onAddTask={addTask}
                    onUpdateTask={updateTask}
                    onDeleteTask={deleteTask}
                    onRenameCategory={renameCategory}
                    onDeleteCategory={deleteCategory}
                  />
                </div>
              ))}
            </ResponsiveGridLayout>
          )}
        </div>

        <DragOverlay>
          {activeTask ? (
            <TaskCard
              task={activeTask}
              onUpdate={() => {}}
              onDelete={() => {}}
            />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
