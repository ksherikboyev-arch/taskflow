export type TaskStatus = 'todo' | 'in_progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type ProjectStatus = 'active' | 'completed' | 'archived';
export type ThemeMode = 'dark' | 'light';
export type AppLanguage = 'en' | 'uz';

/**
 * Frontend-only demonstration account stored in browser localStorage.
 * Passwords are salted and SHA-256 hashed, never stored in plaintext.
 * Note: Client-side storage is strictly for frontend demonstration and is not production-secure.
 */
export interface LocalAccount {
  id: string;
  email: string; // normalized lowercase
  fullName: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

export interface AuthSession {
  userId: string;
  email: string;
  signedInAt: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  role: string;
  language: AppLanguage;
  theme: ThemeMode;
  notifications_enabled: boolean;
  email_digest: boolean;
  deadline_reminders: boolean;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  color: string;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  project_id: string | null;
  category_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  completed_at: string | null;
  position: number;
  created_at: string;
  updated_at: string;
}

export type ActivityAction =
  | 'task_created'
  | 'task_updated'
  | 'task_completed'
  | 'task_moved'
  | 'task_deleted'
  | 'project_created'
  | 'project_updated'
  | 'project_deleted'
  | 'category_created';

export interface ActivityLog {
  id: string;
  user_id: string;
  task_id: string | null;
  project_id: string | null;
  action: ActivityAction | string;
  entity_title: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface TaskInput {
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date?: string | null;
  project_id?: string | null;
  category_id?: string | null;
}

export interface ProjectInput {
  name: string;
  description?: string | null;
  color: string;
  status: ProjectStatus;
}

export interface CategoryInput {
  name: string;
  color: string;
}

export interface DashboardMetrics {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  completionRate: number;
}
