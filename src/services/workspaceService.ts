import {
  ActivityLog,
  AuthSession,
  Category,
  CategoryInput,
  LocalAccount,
  Profile,
  Project,
  ProjectInput,
  Task,
  TaskInput,
  TaskStatus,
} from '../types';
import { generateSalt, hashPassword, verifyPassword } from '../utils/crypto';

const ACCOUNTS_KEY = 'taskflow_accounts_v1';
const SESSION_KEY = 'taskflow_session_v1';
const WORKSPACE_PREFIX = 'taskflow_workspace_v2_';

export interface WorkspaceData {
  profile: Profile;
  projects: Project[];
  categories: Category[];
  tasks: Task[];
  activityLogs: ActivityLog[];
}

function nowIso(): string {
  return new Date().toISOString();
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    if (parsed === null || parsed === undefined) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function readAccounts(): LocalAccount[] {
  const parsed = safeReadJson<unknown>(ACCOUNTS_KEY, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(
    (item): item is LocalAccount =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as LocalAccount).id === 'string' &&
      typeof (item as LocalAccount).email === 'string' &&
      typeof (item as LocalAccount).passwordHash === 'string' &&
      typeof (item as LocalAccount).passwordSalt === 'string'
  );
}

export function readSession(): AuthSession | null {
  const parsed = safeReadJson<unknown>(SESSION_KEY, null);
  if (
    typeof parsed === 'object' &&
    parsed !== null &&
    typeof (parsed as AuthSession).userId === 'string' &&
    typeof (parsed as AuthSession).email === 'string'
  ) {
    return parsed as AuthSession;
  }
  return null;
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function createSeedWorkspace(userId: string, email: string, fullName: string): WorkspaceData {
  const ts = nowIso();
  const dayMs = 86400000;
  const isoOffset = (daysOffset: number) => new Date(Date.now() + daysOffset * dayMs).toISOString();

  const catEng: Category = {
    id: createId(),
    user_id: userId,
    name: 'Engineering',
    color: '#8B5CF6',
    created_at: isoOffset(-30),
  };
  const catDesign: Category = {
    id: createId(),
    user_id: userId,
    name: 'Design',
    color: '#3B82F6',
    created_at: isoOffset(-30),
  };
  const catOps: Category = {
    id: createId(),
    user_id: userId,
    name: 'Operations',
    color: '#10B981',
    created_at: isoOffset(-30),
  };
  const catGrowth: Category = {
    id: createId(),
    user_id: userId,
    name: 'Growth',
    color: '#F59E0B',
    created_at: isoOffset(-30),
  };

  const projPlatform: Project = {
    id: createId(),
    user_id: userId,
    name: 'Core Platform v2.4',
    description: 'Workspace architecture, keyboard workflows, and client-side state performance.',
    color: '#8B5CF6',
    status: 'active',
    created_at: isoOffset(-18),
    updated_at: ts,
  };

  const projDesignSystem: Project = {
    id: createId(),
    user_id: userId,
    name: 'Design System Audit',
    description: 'WCAG AA contrast tokens, dark/light surfaces, and responsive data tables.',
    color: '#3B82F6',
    status: 'active',
    created_at: isoOffset(-12),
    updated_at: ts,
  };

  const projLaunch: Project = {
    id: createId(),
    user_id: userId,
    name: 'Q4 Product Launch',
    description: 'Onboarding polish, release documentation, and interactive analytics rollout.',
    color: '#10B981',
    status: 'active',
    created_at: isoOffset(-25),
    updated_at: ts,
  };

  const tasks: Task[] = [
    {
      id: createId(),
      user_id: userId,
      project_id: projPlatform.id,
      category_id: catEng.id,
      title: 'Refine Kanban drag-and-drop accessibility',
      description: 'Verify smooth pointer and keyboard sorting across all three workflow columns.',
      status: 'in_progress',
      priority: 'urgent',
      due_date: isoOffset(1),
      completed_at: null,
      position: 0,
      created_at: isoOffset(-3),
      updated_at: ts,
    },
    {
      id: createId(),
      user_id: userId,
      project_id: projDesignSystem.id,
      category_id: catDesign.id,
      title: 'Finalize light mode surface elevation tokens',
      description: 'Align card borders, hover states, and chart grid contrast in light mode.',
      status: 'todo',
      priority: 'high',
      due_date: isoOffset(2),
      completed_at: null,
      position: 0,
      created_at: isoOffset(-2),
      updated_at: ts,
    },
    {
      id: createId(),
      user_id: userId,
      project_id: projLaunch.id,
      category_id: catGrowth.id,
      title: 'Prepare customer onboarding checklist',
      description: 'Draft interactive walkthrough steps for new workspace teams.',
      status: 'todo',
      priority: 'medium',
      due_date: isoOffset(-1),
      completed_at: null,
      position: 1,
      created_at: isoOffset(-5),
      updated_at: ts,
    },
    {
      id: createId(),
      user_id: userId,
      project_id: projPlatform.id,
      category_id: catEng.id,
      title: 'Implement LocalStorage state hydration layer',
      description: 'Persist tasks, projects, categories, and settings seamlessly in browser storage.',
      status: 'completed',
      priority: 'high',
      due_date: isoOffset(-1),
      completed_at: isoOffset(-1),
      position: 0,
      created_at: isoOffset(-4),
      updated_at: isoOffset(-1),
    },
    {
      id: createId(),
      user_id: userId,
      project_id: projDesignSystem.id,
      category_id: catDesign.id,
      title: 'Audit tabular numerals across KPI cards',
      description: 'Ensure vertical numeric alignment in tables and dashboard summaries.',
      status: 'completed',
      priority: 'medium',
      due_date: isoOffset(-2),
      completed_at: isoOffset(-2),
      position: 1,
      created_at: isoOffset(-6),
      updated_at: isoOffset(-2),
    },
    {
      id: createId(),
      user_id: userId,
      project_id: projPlatform.id,
      category_id: catEng.id,
      title: 'Optimize weekly productivity chart calculations',
      description: 'Compute 7-day and 6-month series cleanly from task timestamps.',
      status: 'completed',
      priority: 'low',
      due_date: isoOffset(-3),
      completed_at: isoOffset(0),
      position: 2,
      created_at: isoOffset(-5),
      updated_at: ts,
    },
    {
      id: createId(),
      user_id: userId,
      project_id: projLaunch.id,
      category_id: catOps.id,
      title: 'Review release notes and bilingual copy',
      description: 'Verify English and Uzbek translations across all views and modals.',
      status: 'in_progress',
      priority: 'medium',
      due_date: isoOffset(4),
      completed_at: null,
      position: 1,
      created_at: isoOffset(-1),
      updated_at: ts,
    },
    {
      id: createId(),
      user_id: userId,
      project_id: projLaunch.id,
      category_id: catGrowth.id,
      title: 'Run responsive layout QA on mobile breakpoints',
      description: 'Test sidebar drawer, filters, and modal forms at 375px and 768px widths.',
      status: 'completed',
      priority: 'high',
      due_date: isoOffset(-4),
      completed_at: isoOffset(-3),
      position: 3,
      created_at: isoOffset(-6),
      updated_at: isoOffset(-3),
    },
  ];

  const activityLogs: ActivityLog[] = [
    {
      id: createId(),
      user_id: userId,
      task_id: tasks[5].id,
      project_id: projPlatform.id,
      action: 'task_completed',
      entity_title: tasks[5].title,
      metadata: {},
      created_at: isoOffset(0),
    },
    {
      id: createId(),
      user_id: userId,
      task_id: tasks[0].id,
      project_id: projPlatform.id,
      action: 'task_moved',
      entity_title: tasks[0].title,
      metadata: { to: 'in_progress' },
      created_at: isoOffset(-1),
    },
    {
      id: createId(),
      user_id: userId,
      task_id: tasks[3].id,
      project_id: projPlatform.id,
      action: 'task_completed',
      entity_title: tasks[3].title,
      metadata: {},
      created_at: isoOffset(-1),
    },
    {
      id: createId(),
      user_id: userId,
      task_id: null,
      project_id: projDesignSystem.id,
      action: 'project_created',
      entity_title: projDesignSystem.name,
      metadata: {},
      created_at: isoOffset(-2),
    },
  ];

  return {
    profile: {
      id: userId,
      email,
      full_name: fullName,
      avatar_url: null,
      role: 'Product Lead',
      language: 'en',
      theme: 'dark',
      notifications_enabled: true,
      email_digest: true,
      deadline_reminders: true,
      created_at: isoOffset(-30),
      updated_at: ts,
    },
    projects: [projPlatform, projDesignSystem, projLaunch],
    categories: [catEng, catDesign, catOps, catGrowth],
    tasks,
    activityLogs,
  };
}

export function createEmptyWorkspace(current: WorkspaceData): WorkspaceData {
  return {
    profile: current.profile,
    projects: [],
    categories: current.categories.length
      ? current.categories
      : createSeedWorkspace(current.profile.id, current.profile.email, current.profile.full_name)
          .categories,
    tasks: [],
    activityLogs: [],
  };
}

function workspaceStorageKey(userId: string): string {
  return `${WORKSPACE_PREFIX}${userId}`;
}

function validateWorkspaceShape(raw: unknown, account: LocalAccount): WorkspaceData {
  if (typeof raw !== 'object' || raw === null) {
    const seeded = createSeedWorkspace(account.id, account.email, account.fullName);
    safeWriteJson(workspaceStorageKey(account.id), seeded);
    return seeded;
  }

  const candidate = raw as Partial<WorkspaceData>;
  if (
    !candidate.profile ||
    !Array.isArray(candidate.projects) ||
    !Array.isArray(candidate.categories) ||
    !Array.isArray(candidate.tasks) ||
    !Array.isArray(candidate.activityLogs)
  ) {
    const seeded = createSeedWorkspace(account.id, account.email, account.fullName);
    safeWriteJson(workspaceStorageKey(account.id), seeded);
    return seeded;
  }

  return candidate as WorkspaceData;
}

function readWorkspaceForAccount(account: LocalAccount): WorkspaceData {
  const raw = safeReadJson<unknown>(workspaceStorageKey(account.id), null);
  return validateWorkspaceShape(raw, account);
}

function writeWorkspaceForUser(userId: string, data: WorkspaceData): void {
  safeWriteJson(workspaceStorageKey(userId), data);
}

function prependLog(
  data: WorkspaceData,
  userId: string,
  payload: {
    action: string;
    entity_title: string;
    task_id?: string | null;
    project_id?: string | null;
    metadata?: Record<string, unknown>;
  }
): ActivityLog[] {
  const entry: ActivityLog = {
    id: createId(),
    user_id: userId,
    task_id: payload.task_id ?? null,
    project_id: payload.project_id ?? null,
    action: payload.action,
    entity_title: payload.entity_title,
    metadata: payload.metadata ?? {},
    created_at: nowIso(),
  };
  return [entry, ...data.activityLogs].slice(0, 40);
}

export const authService = {
  async registerAccount(input: {
    fullName: string;
    email: string;
    password: string;
  }): Promise<{ account: LocalAccount; workspace: WorkspaceData }> {
    const fullName = input.fullName.trim();
    const email = normalizeEmail(input.email);
    const password = input.password;

    if (!fullName) {
      throw new Error('Full name is required.');
    }
    if (!email || !isValidEmail(email)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!password || password.trim().length === 0) {
      throw new Error('Password is required.');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    const accounts = readAccounts();
    const duplicate = accounts.find((acc) => normalizeEmail(acc.email) === email);
    if (duplicate) {
      throw new Error('An account with this email address is already registered.');
    }

    const salt = generateSalt();
    const passwordHash = await hashPassword(password, salt);
    const newAccount: LocalAccount = {
      id: createId(),
      email,
      fullName,
      passwordSalt: salt,
      passwordHash,
      createdAt: nowIso(),
    };

    const nextAccounts = [...accounts, newAccount];
    safeWriteJson(ACCOUNTS_KEY, nextAccounts);

    const workspace = createSeedWorkspace(newAccount.id, newAccount.email, newAccount.fullName);
    writeWorkspaceForUser(newAccount.id, workspace);

    const session: AuthSession = {
      userId: newAccount.id,
      email: newAccount.email,
      signedInAt: nowIso(),
    };
    safeWriteJson(SESSION_KEY, session);

    return { account: newAccount, workspace };
  },

  async signIn(input: {
    email: string;
    password: string;
  }): Promise<{ account: LocalAccount; workspace: WorkspaceData }> {
    const email = normalizeEmail(input.email);
    const password = input.password;

    if (!email || !isValidEmail(email)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!password || password.length === 0) {
      throw new Error('Password is required.');
    }

    const accounts = readAccounts();
    const account = accounts.find((acc) => normalizeEmail(acc.email) === email);
    if (!account) {
      throw new Error('No registered account found for this email address.');
    }

    const isMatch = await verifyPassword(password, account.passwordSalt, account.passwordHash);
    if (!isMatch) {
      throw new Error('Incorrect password. Please try again.');
    }

    const session: AuthSession = {
      userId: account.id,
      email: account.email,
      signedInAt: nowIso(),
    };
    safeWriteJson(SESSION_KEY, session);

    const workspace = readWorkspaceForAccount(account);
    return { account, workspace };
  },

  async resetLocalPassword(input: { email: string; newPassword: string }): Promise<void> {
    const email = normalizeEmail(input.email);
    const newPassword = input.newPassword;

    if (!email || !isValidEmail(email)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!newPassword || newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters long.');
    }

    const accounts = readAccounts();
    const idx = accounts.findIndex((acc) => normalizeEmail(acc.email) === email);
    if (idx === -1) {
      throw new Error('No registered account found for this email address.');
    }

    const salt = generateSalt();
    const passwordHash = await hashPassword(newPassword, salt);
    const updatedAccounts = [...accounts];
    updatedAccounts[idx] = {
      ...updatedAccounts[idx],
      passwordSalt: salt,
      passwordHash,
    };
    safeWriteJson(ACCOUNTS_KEY, updatedAccounts);
  },

  restoreSession(): { account: LocalAccount; workspace: WorkspaceData } | null {
    const session = readSession();
    if (!session) return null;

    const accounts = readAccounts();
    const account = accounts.find((acc) => acc.id === session.userId);
    if (!account) {
      clearSession();
      return null;
    }

    const workspace = readWorkspaceForAccount(account);
    return { account, workspace };
  },

  updateAccountName(userId: string, fullName: string): void {
    const accounts = readAccounts();
    const idx = accounts.findIndex((acc) => acc.id === userId);
    if (idx === -1) return;
    const updated = [...accounts];
    updated[idx] = { ...updated[idx], fullName };
    safeWriteJson(ACCOUNTS_KEY, updated);
  },

  signOut(): void {
    clearSession();
  },
};

export const workspaceService = {
  resetToSample(account: LocalAccount): WorkspaceData {
    const seeded = createSeedWorkspace(account.id, account.email, account.fullName);
    writeWorkspaceForUser(account.id, seeded);
    return seeded;
  },

  clearAll(userId: string, current: WorkspaceData): WorkspaceData {
    const empty = createEmptyWorkspace(current);
    writeWorkspaceForUser(userId, empty);
    return empty;
  },

  createTask(userId: string, current: WorkspaceData, input: TaskInput): WorkspaceData {
    const ts = nowIso();
    const task: Task = {
      id: createId(),
      user_id: userId,
      project_id: input.project_id || null,
      category_id: input.category_id || null,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      status: input.status,
      priority: input.priority,
      due_date: input.due_date || null,
      completed_at: input.status === 'completed' ? ts : null,
      position: current.tasks.filter((t) => t.status === input.status).length,
      created_at: ts,
      updated_at: ts,
    };
    const next: WorkspaceData = {
      ...current,
      tasks: [task, ...current.tasks],
      activityLogs: prependLog(current, userId, {
        action: 'task_created',
        entity_title: task.title,
        task_id: task.id,
        project_id: task.project_id,
      }),
    };
    writeWorkspaceForUser(userId, next);
    return next;
  },

  updateTask(
    userId: string,
    current: WorkspaceData,
    taskId: string,
    updates: Partial<TaskInput> & { position?: number; completed_at?: string | null },
    actionType = 'task_updated'
  ): WorkspaceData {
    const ts = nowIso();
    let updatedTask: Task | null = null;

    const tasks = current.tasks.map((t) => {
      if (t.id !== taskId) return t;
      const nextCompletedAt =
        updates.status === 'completed'
          ? updates.completed_at ?? t.completed_at ?? ts
          : updates.status !== undefined
            ? null
            : t.completed_at;
      updatedTask = {
        ...t,
        ...updates,
        completed_at: nextCompletedAt,
        updated_at: ts,
      };
      return updatedTask;
    });

    if (!updatedTask) return current;

    const target = updatedTask as Task;
    const next: WorkspaceData = {
      ...current,
      tasks,
      activityLogs: prependLog(current, userId, {
        action: updates.status === 'completed' ? 'task_completed' : actionType,
        entity_title: target.title,
        task_id: target.id,
        project_id: target.project_id,
      }),
    };
    writeWorkspaceForUser(userId, next);
    return next;
  },

  moveTask(
    userId: string,
    current: WorkspaceData,
    taskId: string,
    targetStatus: TaskStatus,
    targetPosition: number
  ): WorkspaceData {
    const moving = current.tasks.find((t) => t.id === taskId);
    if (!moving) return current;

    const ts = nowIso();
    const isStatusChange = moving.status !== targetStatus;

    // Rebuild target column ordering cleanly
    const targetColumn = current.tasks
      .filter((t) => t.id !== taskId && t.status === targetStatus)
      .sort((a, b) => a.position - b.position);

    const clampedIndex = Math.max(0, Math.min(targetPosition, targetColumn.length));
    const updatedMoving: Task = {
      ...moving,
      status: targetStatus,
      completed_at: targetStatus === 'completed' ? moving.completed_at ?? ts : null,
      updated_at: ts,
    };
    targetColumn.splice(clampedIndex, 0, updatedMoving);

    const positionMap = new Map<string, { status: TaskStatus; position: number; completed_at: string | null; updated_at: string }>();
    targetColumn.forEach((t, idx) => {
      positionMap.set(t.id, {
        status: targetStatus,
        position: idx,
        completed_at: t.completed_at,
        updated_at: t.id === taskId ? ts : t.updated_at,
      });
    });

    if (isStatusChange) {
      const sourceColumn = current.tasks
        .filter((t) => t.id !== taskId && t.status === moving.status)
        .sort((a, b) => a.position - b.position);
      sourceColumn.forEach((t, idx) => {
        positionMap.set(t.id, {
          status: t.status,
          position: idx,
          completed_at: t.completed_at,
          updated_at: t.updated_at,
        });
      });
    }

    const tasks = current.tasks.map((t) => {
      const patch = positionMap.get(t.id);
      return patch ? { ...t, ...patch } : t;
    });

    const next: WorkspaceData = {
      ...current,
      tasks,
      activityLogs: isStatusChange
        ? prependLog(current, userId, {
            action: targetStatus === 'completed' ? 'task_completed' : 'task_moved',
            entity_title: moving.title,
            task_id: moving.id,
            project_id: moving.project_id,
          })
        : current.activityLogs,
    };
    writeWorkspaceForUser(userId, next);
    return next;
  },

  deleteTask(userId: string, current: WorkspaceData, task: Task): WorkspaceData {
    const next: WorkspaceData = {
      ...current,
      tasks: current.tasks.filter((t) => t.id !== task.id),
      activityLogs: prependLog(current, userId, {
        action: 'task_deleted',
        entity_title: task.title,
      }),
    };
    writeWorkspaceForUser(userId, next);
    return next;
  },

  createProject(userId: string, current: WorkspaceData, input: ProjectInput): WorkspaceData {
    const ts = nowIso();
    const project: Project = {
      id: createId(),
      user_id: userId,
      name: input.name.trim(),
      description: input.description?.trim() || null,
      color: input.color,
      status: input.status,
      created_at: ts,
      updated_at: ts,
    };
    const next: WorkspaceData = {
      ...current,
      projects: [project, ...current.projects],
      activityLogs: prependLog(current, userId, {
        action: 'project_created',
        entity_title: project.name,
        project_id: project.id,
      }),
    };
    writeWorkspaceForUser(userId, next);
    return next;
  },

  updateProject(
    userId: string,
    current: WorkspaceData,
    projectId: string,
    updates: Partial<ProjectInput>
  ): WorkspaceData {
    const ts = nowIso();
    let updatedProject: Project | null = null;
    const projects = current.projects.map((p) => {
      if (p.id !== projectId) return p;
      updatedProject = { ...p, ...updates, updated_at: ts };
      return updatedProject;
    });
    if (!updatedProject) return current;

    const target = updatedProject as Project;
    const next: WorkspaceData = {
      ...current,
      projects,
      activityLogs: prependLog(current, userId, {
        action: 'project_updated',
        entity_title: target.name,
        project_id: target.id,
      }),
    };
    writeWorkspaceForUser(userId, next);
    return next;
  },

  deleteProject(userId: string, current: WorkspaceData, project: Project): WorkspaceData {
    const next: WorkspaceData = {
      ...current,
      projects: current.projects.filter((p) => p.id !== project.id),
      tasks: current.tasks.map((t) =>
        t.project_id === project.id ? { ...t, project_id: null } : t
      ),
      activityLogs: prependLog(current, userId, {
        action: 'project_deleted',
        entity_title: project.name,
      }),
    };
    writeWorkspaceForUser(userId, next);
    return next;
  },

  createCategory(userId: string, current: WorkspaceData, input: CategoryInput): WorkspaceData {
    const category: Category = {
      id: createId(),
      user_id: userId,
      name: input.name.trim(),
      color: input.color,
      created_at: nowIso(),
    };
    const next: WorkspaceData = {
      ...current,
      categories: [...current.categories, category],
      activityLogs: prependLog(current, userId, {
        action: 'category_created',
        entity_title: category.name,
      }),
    };
    writeWorkspaceForUser(userId, next);
    return next;
  },

  deleteCategory(userId: string, current: WorkspaceData, categoryId: string): WorkspaceData {
    const next: WorkspaceData = {
      ...current,
      categories: current.categories.filter((c) => c.id !== categoryId),
      tasks: current.tasks.map((t) =>
        t.category_id === categoryId ? { ...t, category_id: null } : t
      ),
    };
    writeWorkspaceForUser(userId, next);
    return next;
  },

  updateProfile(userId: string, current: WorkspaceData, updates: Partial<Profile>): WorkspaceData {
    if (updates.full_name) {
      authService.updateAccountName(userId, updates.full_name);
    }
    const next: WorkspaceData = {
      ...current,
      profile: {
        ...current.profile,
        ...updates,
        updated_at: nowIso(),
      },
    };
    writeWorkspaceForUser(userId, next);
    return next;
  },
};
