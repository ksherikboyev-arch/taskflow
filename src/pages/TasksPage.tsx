import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Circle, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { useTaskFlowStore } from '../store/useTaskFlowStore';
import { Task, TaskPriority, TaskStatus } from '../types';
import { formatShortDate, isTaskOverdue } from '../utils/dates';
import { TaskModal } from '../components/tasks/TaskModal';

type SortOption = 'created_desc' | 'due_asc' | 'priority_desc' | 'title_asc';

const PRIORITY_RANK: Record<TaskPriority, number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export function TasksPage() {
  const { t, language } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();

  const tasks = useTaskFlowStore((s) => s.tasks);
  const projects = useTaskFlowStore((s) => s.projects);
  const categories = useTaskFlowStore((s) => s.categories);
  const updateTask = useTaskFlowStore((s) => s.updateTask);
  const deleteTask = useTaskFlowStore((s) => s.deleteTask);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [projectFilter, setProjectFilter] = useState<string>(
    searchParams.get('project') || 'all'
  );
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('created_desc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    const paramProject = searchParams.get('project');
    if (paramProject) {
      setProjectFilter(paramProject);
    }
  }, [searchParams]);

  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const hasActiveFilters =
    search.trim() !== '' ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    projectFilter !== 'all' ||
    categoryFilter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setProjectFilter('all');
    setCategoryFilter('all');
    if (searchParams.has('project')) {
      setSearchParams({});
    }
  };

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks
      .filter((task) => {
        if (statusFilter !== 'all' && task.status !== statusFilter) return false;
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
        if (projectFilter !== 'all' && task.project_id !== projectFilter) return false;
        if (categoryFilter !== 'all' && task.category_id !== categoryFilter) return false;
        if (query) {
          const matchTitle = task.title.toLowerCase().includes(query);
          const matchDesc = (task.description || '').toLowerCase().includes(query);
          if (!matchTitle && !matchDesc) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'title_asc') return a.title.localeCompare(b.title);
        if (sortBy === 'priority_desc') return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
        if (sortBy === 'due_asc') {
          if (!a.due_date && !b.due_date) return 0;
          if (!a.due_date) return 1;
          if (!b.due_date) return -1;
          return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
        }
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [tasks, search, statusFilter, priorityFilter, projectFilter, categoryFilter, sortBy]);

  const toggleCompletion = (task: Task) => {
    const nextStatus: TaskStatus = task.status === 'completed' ? 'todo' : 'completed';
    updateTask(task.id, { status: nextStatus });
  };

  const priorityTextClass = (priority: TaskPriority) => {
    switch (priority) {
      case 'urgent':
        return 'text-red-600 dark:text-red-400 font-medium';
      case 'high':
        return 'text-amber-600 dark:text-amber-400 font-medium';
      case 'medium':
        return 'text-blue-600 dark:text-blue-400';
      default:
        return 'text-slate-500 dark:text-slate-400';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {t.tasks.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.tasks.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingTask(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{t.tasks.newTask}</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-4 space-y-3">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.tasks.searchPlaceholder}
              aria-label={t.tasks.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
            />
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.06] overflow-x-auto"
            role="tablist"
          >
            {(['all', 'todo', 'in_progress', 'completed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                role="tab"
                aria-selected={statusFilter === st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === st
                    ? 'bg-white dark:bg-[#1E1E2A] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {st === 'all' ? t.tasks.allStatuses : t.status[st]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={priorityFilter}
            aria-label={t.tasks.allPriorities}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}
            className="px-3 py-2 rounded-lg text-xs font-medium bg-slate-50 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
          >
            <option value="all">{t.tasks.allPriorities}</option>
            <option value="urgent">{t.priority.urgent}</option>
            <option value="high">{t.priority.high}</option>
            <option value="medium">{t.priority.medium}</option>
            <option value="low">{t.priority.low}</option>
          </select>

          <select
            value={projectFilter}
            aria-label={t.tasks.allProjects}
            onChange={(e) => {
              const val = e.target.value;
              setProjectFilter(val);
              if (val === 'all' && searchParams.has('project')) {
                setSearchParams({});
              }
            }}
            className="px-3 py-2 rounded-lg text-xs font-medium bg-slate-50 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
          >
            <option value="all">{t.tasks.allProjects}</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            aria-label={t.tasks.allCategories}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-lg text-xs font-medium bg-slate-50 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
          >
            <option value="all">{t.tasks.allCategories}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            aria-label={t.tasks.sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3 py-2 rounded-lg text-xs font-medium bg-slate-50 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
          >
            <option value="created_desc">{t.tasks.sortCreatedDesc}</option>
            <option value="due_asc">{t.tasks.sortDueAsc}</option>
            <option value="priority_desc">{t.tasks.sortPriorityDesc}</option>
            <option value="title_asc">{t.tasks.sortTitleAsc}</option>
          </select>
        </div>
      </div>

      {/* Task List Table */}
      <div className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <p className="text-base font-medium text-slate-900 dark:text-slate-100">
              {t.tasks.emptyTitle}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              {t.tasks.emptyDesc}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-white/[0.1] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors"
                >
                  {t.tasks.clearFilters}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditingTask(null);
                  setModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>{t.tasks.createFirst}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/[0.08] text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 pl-5 pr-3">{t.tasks.table.task}</th>
                  <th className="py-3 px-3">{t.tasks.table.status}</th>
                  <th className="py-3 px-3">{t.tasks.table.priority}</th>
                  <th className="py-3 px-3 hidden md:table-cell">{t.tasks.table.project}</th>
                  <th className="py-3 px-3 hidden lg:table-cell">{t.tasks.table.category}</th>
                  <th className="py-3 px-3 text-right">{t.tasks.table.dueDate}</th>
                  <th className="py-3 pl-3 pr-5 text-right">{t.tasks.table.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06] text-sm">
                {filteredTasks.map((task) => {
                  const proj = task.project_id ? projectMap.get(task.project_id) : null;
                  const cat = task.category_id ? categoryMap.get(task.category_id) : null;
                  const overdue = isTaskOverdue(task.due_date, task.status);
                  const isDone = task.status === 'completed';

                  return (
                    <tr
                      key={task.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-3 pl-5 pr-3 max-w-xs sm:max-w-md">
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => toggleCompletion(task)}
                            aria-label={isDone ? t.tasks.reopenTask : t.tasks.markComplete}
                            className="mt-0.5 text-slate-400 hover:text-[#8B5CF6] transition-colors shrink-0"
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            ) : (
                              <Circle className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTask(task);
                              setModalOpen(true);
                            }}
                            className="text-left min-w-0"
                          >
                            <p
                              className={`font-medium truncate ${
                                isDone
                                  ? 'line-through text-slate-400 dark:text-slate-500'
                                  : 'text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              {task.title}
                            </p>
                            {task.description && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                {task.description}
                              </p>
                            )}
                          </button>
                        </div>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap text-xs text-slate-700 dark:text-slate-300">
                        {t.status[task.status]}
                      </td>

                      <td
                        className={`py-3 px-3 whitespace-nowrap text-xs ${priorityTextClass(
                          task.priority
                        )}`}
                      >
                        {t.priority[task.priority]}
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap text-xs text-slate-600 dark:text-slate-400 hidden md:table-cell">
                        {proj ? proj.name : '—'}
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap text-xs text-slate-600 dark:text-slate-400 hidden lg:table-cell">
                        {cat ? cat.name : '—'}
                      </td>

                      <td
                        className={`py-3 px-3 whitespace-nowrap text-right text-xs font-mono tabular-nums ${
                          overdue
                            ? 'text-red-600 dark:text-red-400 font-medium'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {formatShortDate(task.due_date, language)}
                      </td>

                      <td className="py-3 pl-3 pr-5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTask(task);
                              setModalOpen(true);
                            }}
                            aria-label={t.tasks.editTask}
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTask(task)}
                            aria-label={t.tasks.deleteTask}
                            className="p-1.5 rounded-md text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TaskModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        task={editingTask}
      />
    </div>
  );
}
