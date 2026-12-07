import { DashboardMetrics, Task } from '../types';
import { isTaskOverdue } from './dates';

export function computeDashboardMetrics(tasks: Task[]): DashboardMetrics {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const pending = tasks.filter((t) => t.status !== 'completed').length;
  const overdue = tasks.filter((t) => isTaskOverdue(t.due_date, t.status)).length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    completed,
    pending,
    overdue,
    completionRate,
  };
}

export function computeWeeklySeries(tasks: Task[], lang: 'en' | 'uz' = 'en') {
  const days: { key: string; label: string; created: number; completed: number }[] = [];
  const locale = lang === 'uz' ? 'uz-UZ' : 'en-US';

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(d);
    days.push({ key, label, created: 0, completed: 0 });
  }

  const dayMap = new Map(days.map((d) => [d.key, d]));

  for (const task of tasks) {
    const createdKey = task.created_at.slice(0, 10);
    const createdEntry = dayMap.get(createdKey);
    if (createdEntry) {
      createdEntry.created += 1;
    }

    if (task.completed_at) {
      const completedKey = task.completed_at.slice(0, 10);
      const completedEntry = dayMap.get(completedKey);
      if (completedEntry) {
        completedEntry.completed += 1;
      }
    }
  }

  return days;
}

export function computeMonthlySeries(tasks: Task[], lang: 'en' | 'uz' = 'en') {
  const months: { key: string; label: string; created: number; completed: number }[] = [];
  const locale = lang === 'uz' ? 'uz-UZ' : 'en-US';

  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = new Intl.DateTimeFormat(locale, { month: 'short' }).format(d);
    months.push({ key, label, created: 0, completed: 0 });
  }

  const monthMap = new Map(months.map((m) => [m.key, m]));

  for (const task of tasks) {
    const createdKey = task.created_at.slice(0, 7);
    const mEntry = monthMap.get(createdKey);
    if (mEntry) mEntry.created += 1;

    if (task.completed_at) {
      const compKey = task.completed_at.slice(0, 7);
      const cEntry = monthMap.get(compKey);
      if (cEntry) cEntry.completed += 1;
    }
  }

  return months;
}

export function computeStatusDistribution(tasks: Task[], labels: Record<string, string>) {
  const counts = {
    todo: 0,
    in_progress: 0,
    completed: 0,
  };

  for (const t of tasks) {
    counts[t.status] += 1;
  }

  return [
    { name: labels.todo, key: 'todo', value: counts.todo, color: '#64748B' },
    { name: labels.in_progress, key: 'in_progress', value: counts.in_progress, color: '#8B5CF6' },
    { name: labels.completed, key: 'completed', value: counts.completed, color: '#10B981' },
  ];
}

export function computePriorityDistribution(tasks: Task[], labels: Record<string, string>) {
  const counts = {
    low: 0,
    medium: 0,
    high: 0,
    urgent: 0,
  };

  for (const t of tasks) {
    counts[t.priority] += 1;
  }

  return [
    { name: labels.low, key: 'low', value: counts.low, color: '#64748B' },
    { name: labels.medium, key: 'medium', value: counts.medium, color: '#3B82F6' },
    { name: labels.high, key: 'high', value: counts.high, color: '#F59E0B' },
    { name: labels.urgent, key: 'urgent', value: counts.urgent, color: '#EF4444' },
  ];
}
