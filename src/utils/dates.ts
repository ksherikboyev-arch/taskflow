export function isTaskOverdue(dueDate: string | null, status: string): boolean {
  if (!dueDate || status === 'completed') return false;
  return new Date(dueDate).getTime() < Date.now();
}

export function formatShortDate(dateStr: string | null, lang: 'en' | 'uz' = 'en'): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(lang === 'uz' ? 'uz-UZ' : 'en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatDateTimeInput(dateStr: string | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatRelativeTime(dateStr: string, lang: 'en' | 'uz' = 'en'): string {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return lang === 'uz' ? 'hozirgina' : 'just now';
  if (minutes < 60) return lang === 'uz' ? `${minutes} daq oldin` : `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return lang === 'uz' ? `${hours} soat oldin` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return lang === 'uz' ? `${days} kun oldin` : `${days}d ago`;
  return formatShortDate(dateStr, lang);
}
