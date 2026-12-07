import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { useTaskFlowStore } from '../store/useTaskFlowStore';
import {
  computeDashboardMetrics,
  computeMonthlySeries,
  computePriorityDistribution,
  computeStatusDistribution,
  computeWeeklySeries,
} from '../utils/stats';

export function AnalyticsPage() {
  const { t, language } = useI18n();
  const tasks = useTaskFlowStore((s) => s.tasks);
  const projects = useTaskFlowStore((s) => s.projects);
  const theme = useTaskFlowStore((s) => s.theme);

  const metrics = useMemo(() => computeDashboardMetrics(tasks), [tasks]);
  const weeklyData = useMemo(() => computeWeeklySeries(tasks, language), [tasks, language]);
  const monthlyData = useMemo(() => computeMonthlySeries(tasks, language), [tasks, language]);
  const statusData = useMemo(
    () => computeStatusDistribution(tasks, t.status),
    [tasks, t.status]
  );
  const priorityData = useMemo(
    () => computePriorityDistribution(tasks, t.priority),
    [tasks, t.priority]
  );

  const activeProjectsCount = useMemo(
    () => projects.filter((p) => p.status === 'active').length,
    [projects]
  );

  const urgentOpenCount = useMemo(
    () => tasks.filter((tk) => tk.priority === 'urgent' && tk.status !== 'completed').length,
    [tasks]
  );

  const completedLast7Days = useMemo(
    () => weeklyData.reduce((sum, day) => sum + day.completed, 0),
    [weeklyData]
  );

  const gridColor = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';
  const axisColor = theme === 'dark' ? '#94A3B8' : '#64748B';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#16161F' : '#FFFFFF',
    borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)',
    borderRadius: '8px',
    fontSize: '12px',
    color: theme === 'dark' ? '#F8FAFC' : '#0F172A',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {t.analytics.title}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.analytics.subtitle}</p>
      </div>

      {/* Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.analytics.avgCompletion}
          </p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-[#8B5CF6]">
            {metrics.completionRate}%
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.analytics.completedThisWeek}
          </p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {completedLast7Days}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.analytics.activeProjects}
          </p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
            {activeProjectsCount}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.analytics.urgentOpen}
          </p>
          <p
            className={`mt-2 text-2xl font-semibold font-mono tabular-nums ${
              urgentOpenCount > 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-white'
            }`}
          >
            {urgentOpenCount}
          </p>
        </div>
      </section>

      {tasks.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] py-16 px-6 text-center">
          <BarChart3 className="w-8 h-8 text-slate-400 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm text-slate-500 dark:text-slate-400">{t.analytics.emptyAnalytics}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly Bar Chart */}
          <section className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-5">
              {t.analytics.weeklyChart}
            </h2>
            <div className="h-64 w-full min-h-[256px]">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="created" name={t.dashboard.createdLabel} fill="#64748B" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="completed" name={t.dashboard.completedLabel} fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Monthly Trend Area Chart */}
          <section className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-5">
              {t.analytics.monthlyChart}
            </h2>
            <div className="h-64 w-full min-h-[256px]">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart data={monthlyData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="tfMonthComp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area
                    type="monotone"
                    dataKey="created"
                    name={t.dashboard.createdLabel}
                    stroke="#64748B"
                    strokeWidth={2}
                    fillOpacity={0.1}
                    fill="#64748B"
                  />
                  <Area
                    type="monotone"
                    dataKey="completed"
                    name={t.dashboard.completedLabel}
                    stroke="#10B981"
                    strokeWidth={2.2}
                    fillOpacity={1}
                    fill="url(#tfMonthComp)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Status Distribution Donut */}
          <section className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-5">
              {t.analytics.statusChart}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
              <div className="h-56 w-full min-h-[224px]">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={56}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {statusData.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                {statusData.map((item) => (
                  <div key={item.key} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-slate-700 dark:text-slate-300">{item.name}</span>
                    </div>
                    <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-white">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Priority Distribution Bar Chart */}
          <section className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-5">
              {t.analytics.priorityChart}
            </h2>
            <div className="h-56 w-full min-h-[224px] min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart data={priorityData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="value" name={t.analytics.tasksSeriesLabel} radius={[4, 4, 0, 0]}>
                    {priorityData.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
