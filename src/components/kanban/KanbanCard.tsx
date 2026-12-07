import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { useI18n } from '../../hooks/useI18n';
import { Category, Project, Task } from '../../types';
import { formatShortDate, isTaskOverdue } from '../../utils/dates';

interface KanbanCardProps {
  task: Task;
  project?: Project | null;
  category?: Category | null;
  onClick: (task: Task) => void;
  isOverlay?: boolean;
}

export function KanbanCard({ task, project, category, onClick, isOverlay }: KanbanCardProps) {
  const { t, language } = useI18n();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: 'task', task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const overdue = isTaskOverdue(task.due_date, task.status);

  const priorityColor =
    task.priority === 'urgent'
      ? 'text-red-600 dark:text-red-400'
      : task.priority === 'high'
        ? 'text-amber-600 dark:text-amber-400'
        : task.priority === 'medium'
          ? 'text-blue-600 dark:text-blue-400'
          : 'text-slate-500 dark:text-slate-400';

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => onClick(task)}
      className={`group rounded-lg bg-white dark:bg-[#16161F] border border-slate-200 dark:border-white/[0.08] p-3.5 cursor-pointer select-none transition-colors hover:border-[#8B5CF6]/50 ${
        isDragging ? 'opacity-35' : ''
      } ${isOverlay ? 'shadow-xl ring-1 ring-[#8B5CF6]/50' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
          {task.title}
        </h3>
        <button
          type="button"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          aria-label="Drag task"
          className="p-1 -mr-1 -mt-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-grab active:cursor-grabbing shrink-0"
        >
          <GripVertical className="w-3.5 h-3.5" />
        </button>
      </div>

      {task.description && (
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
          {task.description}
        </p>
      )}

      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          <span className={`font-medium shrink-0 ${priorityColor}`}>
            {t.priority[task.priority]}
          </span>
          {(project || category) && (
            <span className="text-slate-400 truncate">
              · {project?.name || category?.name}
            </span>
          )}
        </div>

        {task.due_date && (
          <span
            className={`font-mono tabular-nums shrink-0 ${
              overdue ? 'text-red-600 dark:text-red-400 font-medium' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {formatShortDate(task.due_date, language)}
          </span>
        )}
      </div>
    </div>
  );
}
