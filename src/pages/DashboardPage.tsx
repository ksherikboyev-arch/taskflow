import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { CalendarClock, CheckCircle2, Plus, ArrowUpRight, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useI18n } from '../hooks/useI18n';
import { useTaskFlowStore } from '../store/useTaskFlowStore';
import { computeDashboardMetrics, computeWeeklySeries } from '../utils/stats';
import { formatRelativeTime, formatShortDate, isTaskOverdue } from '../utils/dates';
import { TaskModal } from '../components/tasks/TaskModal';
import { Task } from '../types';

export function DashboardPage() {
  const { t, language } = useI18n();
  const tasks = useTaskFlowStore((s) => s.tasks);
  const projects = useTaskFlowStore((s) => s.projects);
  const activityLogs = useTaskFlowStore((s) => s.activityLogs);
  const resetSampleData = useTaskFlowStore((s) => s.resetSampleData);
  const theme = useTaskFlowStore((s) => s.theme);

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const metrics = useMemo(() => computeDashboardMetrics(tasks), [tasks]);
  const weeklyData = useMemo(() => computeWeeklySeries(tasks, language), [tasks, language]);

  const upcomingDeadlines = useMemo(() => {
    return tasks
      .filter((task) => task.status !== 'completed' && Boolean(task.due_date))
      .sort((a, b) => new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime())
      .slice(0, 6);
  }, [tasks]);

  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);

  const formatActivityVerb = (action: string) => {
    switch (action) {
      case 'task_completed':
        return language === 'uz' ? 'Vazifa bajarildi' : 'Completed task';
      case 'task_created':
        return language === 'uz' ? 'Vazifa yaratildi' : 'Created task';
      case 'task_moved':
        return language === 'uz' ? 'Holat o‘zgartirildi' : 'Moved task';
      case 'task_deleted':
        return language === 'uz' ? 'Vazifa o‘chirildi' : 'Deleted task';
      case 'project_created':
        return language === 'uz' ? 'Loyiha yaratildi' : 'Created project';
      case 'project_updated':
        return language === 'uz' ? 'Loyiha yangilandi' : 'Updated project';
      default:
        return language === 'uz' ? 'Yangilandi' : 'Updated';
    }
  };

  const gridColor = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';
  const axisColor = theme === 'dark' ? '#94A3B8' : '#64748B';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {t.dashboard.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.dashboard.subtitle}</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {tasks.length === 0 && (
            <button
              type="button"
              onClick={resetSampleData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#121218] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#8B5CF6]" />
              <span>{t.settings.restoreSample}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setSelectedTask(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.dashboard.newTask}</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4"
      >
        <div className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.totalTasks}
          </p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
            {metrics.total}
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.completedTasks}
          </p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {metrics.completed}
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.pendingTasks}
          </p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
            {metrics.pending}
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.overdueTasks}
          </p>
          <p
            className={`mt-2 text-2xl font-semibold font-mono tabular-nums ${
              metrics.overdue > 0
                ? 'text-red-600 dark:text-red-400'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {metrics.overdue}
          </p>
        </div>

        <div className="col-span-2 md:col-span-1 rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.dashboard.completionRate}
            </p>
            <span className="text-xs font-mono tabular-nums text-[#8B5CF6]">
              {metrics.completionRate}%
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
            {metrics.completionRate}%
          </p>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#8B5CF6] transition-all duration-300"
              style={{ width: `${metrics.completionRate}%` }}
            />
          </div>
        </div>
      </motion.section>

      {/* Chart + Deadlines Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-6 flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {t.dashboard.weeklyProductivity}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.dashboard.weeklySubtitle}
              </p>
            </div>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#8B5CF6] hover:text-[#7C3AED] whitespace-nowrap"
            >
              <span>{t.nav.analytics}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-64 w-full min-h-[256px] min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <AreaChart data={weeklyData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="tfCompletedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="tfCreatedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#64748B" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#64748B" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: axisColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: axisColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#16161F' : '#FFFFFF',
                    borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: theme === 'dark' ? '#F8FAFC' : '#0F172A',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="created"
                  name={t.dashboard.createdLabel}
                  stroke="#64748B"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#tfCreatedGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name={t.dashboard.completedLabel}
                  stroke="#8B5CF6"
                  strokeWidth={2.2}
                  fillOpacity={1}
                  fill="url(#tfCompletedGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {t.dashboard.upcomingDeadlines}
            </h2>
            <Link
              to="/tasks"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#8B5CF6] hover:text-[#7C3AED] whitespace-nowrap"
            >
              <span>{t.nav.tasks}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <CalendarClock className="w-7 h-7 text-slate-400 dark:text-slate-600 mb-2" />
              <p className="text-sm text-slate-500 dark:text-slate-400">{t.dashboard.noDeadlines}</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
              {upcomingDeadlines.map((task) => {
                const overdue = isTaskOverdue(task.due_date, task.status);
                const proj = task.project_id ? projectMap.get(task.project_id) : null;
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => {
                      setSelectedTask(task);
                      setModalOpen(true);
                    }}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {t.priority[task.priority]}
                        {proj ? ` · ${proj.name}` : ''}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-mono tabular-nums shrink-0 ${
                        overdue
                          ? 'text-red-600 dark:text-red-400 font-medium'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {formatShortDate(task.due_date, language)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Recent Activity */}
      <section className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-6">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
          {t.dashboard.recentActivity}
        </h2>

        {activityLogs.length === 0 ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="w-7 h-7 text-slate-400 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm text-slate-500 dark:text-slate-400">{t.dashboard.noActivity}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
            {activityLogs.slice(0, 8).map((log) => (
              <div
                key={log.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
              >
                <div className="text-sm text-slate-700 dark:text-slate-300 min-w-0 truncate">
                  <span className="text-slate-500 dark:text-slate-400">
                    {formatActivityVerb(log.action)}
                  </span>{' '}
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {log.entity_title}
                  </span>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                  {formatRelativeTime(log.created_at, language)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <TaskModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedTask(null);
        }}
        task={selectedTask}
      />
    </div>
  );
}
