import { useMemo, useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { useTaskFlowStore } from '../store/useTaskFlowStore';
import { Category, Project, Task, TaskStatus } from '../types';
import { KanbanCard } from '../components/kanban/KanbanCard';
import { TaskModal } from '../components/tasks/TaskModal';

const COLUMNS: TaskStatus[] = ['todo', 'in_progress', 'completed'];

function KanbanColumn({
  status,
  title,
  tasks,
  projectMap,
  categoryMap,
  emptyLabel,
  addLabel,
  onAddTask,
  onSelectTask,
}: {
  status: TaskStatus;
  title: string;
  tasks: Task[];
  projectMap: Map<string, Project>;
  categoryMap: Map<string, Category>;
  emptyLabel: string;
  addLabel: string;
  onAddTask: (status: TaskStatus) => void;
  onSelectTask: (task: Task) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: { type: 'column', status },
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-xl bg-slate-100/70 dark:bg-[#101016] border transition-colors min-h-[460px] ${
        isOver
          ? 'border-[#8B5CF6] bg-[#8B5CF6]/[0.04]'
          : 'border-slate-200 dark:border-white/[0.08]'
      }`}
    >
      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            {title}
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {tasks.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onAddTask(status)}
          aria-label={addLabel}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/[0.06] transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 p-3 space-y-2.5">
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div className="h-32 rounded-lg border border-dashed border-slate-300 dark:border-white/[0.1] flex items-center justify-center text-xs text-slate-400 dark:text-slate-500">
              {emptyLabel}
            </div>
          ) : (
            tasks.map((task) => (
              <KanbanCard
                key={task.id}
                task={task}
                project={task.project_id ? projectMap.get(task.project_id) ?? null : null}
                category={task.category_id ? categoryMap.get(task.category_id) ?? null : null}
                onClick={onSelectTask}
              />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  );
}

export function KanbanPage() {
  const { t } = useI18n();
  const tasks = useTaskFlowStore((s) => s.tasks);
  const projects = useTaskFlowStore((s) => s.projects);
  const categories = useTaskFlowStore((s) => s.categories);
  const moveTask = useTaskFlowStore((s) => s.moveTask);

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>('todo');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      todo: [],
      in_progress: [],
      completed: [],
    };
    for (const task of tasks) {
      grouped[task.status].push(task);
    }
    for (const status of COLUMNS) {
      grouped[status].sort((a, b) => a.position - b.position);
    }
    return grouped;
  }, [tasks]);

  const handleDragStart = (event: DragStartEvent) => {
    const found = tasks.find((tk) => tk.id === event.active.id);
    if (found) setActiveTask(found);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const draggedTask = tasks.find((tk) => tk.id === active.id);
    if (!draggedTask) return;

    let targetStatus: TaskStatus = draggedTask.status;
    let targetPosition = draggedTask.position;

    if (COLUMNS.includes(over.id as TaskStatus)) {
      targetStatus = over.id as TaskStatus;
      targetPosition = tasksByStatus[targetStatus].length;
    } else {
      const overTask = tasks.find((tk) => tk.id === over.id);
      if (overTask) {
        targetStatus = overTask.status;
        const colTasks = tasksByStatus[targetStatus];
        const overIdx = colTasks.findIndex((tk) => tk.id === overTask.id);
        targetPosition = overIdx >= 0 ? overIdx : colTasks.length;
      }
    }

    if (targetStatus !== draggedTask.status || targetPosition !== draggedTask.position) {
      moveTask(draggedTask.id, targetStatus, targetPosition);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {t.kanban.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.kanban.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedTask(null);
            setDefaultStatus('todo');
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{t.dashboard.newTask}</span>
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
          {COLUMNS.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              title={t.status[status]}
              tasks={tasksByStatus[status]}
              projectMap={projectMap}
              categoryMap={categoryMap}
              emptyLabel={t.kanban.emptyColumn}
              addLabel={t.kanban.addToColumn}
              onAddTask={(colStatus) => {
                setSelectedTask(null);
                setDefaultStatus(colStatus);
                setModalOpen(true);
              }}
              onSelectTask={(tk) => {
                setSelectedTask(tk);
                setModalOpen(true);
              }}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? (
            <KanbanCard
              task={activeTask}
              project={activeTask.project_id ? projectMap.get(activeTask.project_id) ?? null : null}
              category={activeTask.category_id ? categoryMap.get(activeTask.category_id) ?? null : null}
              onClick={() => {}}
              isOverlay
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      <TaskModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedTask(null);
        }}
        task={selectedTask}
        defaultStatus={defaultStatus}
      />
    </div>
  );
}
