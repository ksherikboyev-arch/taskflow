import {
  ActivityLog,
  Category,
  CategoryInput,
  Profile,
  Project,
  ProjectInput,
  Task,
  TaskInput,
  TaskStatus,
} from '../types';

const STORAGE_KEY = 'taskflow_workspace_v1';
const DEMO_USER_ID = 'local-user';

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
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createSeedWorkspace(): WorkspaceData {
  const ts = nowIso();
  const dayMs = 86400000;
  const isoOffset = (daysOffset: number) => new Date(Date.now() + daysOffset * dayMs).toISOString();

  const catEng: Category = {
    id: 'cat-eng',
    user_id: DEMO_USER_ID,
    name: 'Engineering',
    color: '#8B5CF6',
    created_at: isoOffset(-30),
  };
  const catDesign: Category = {
    id: 'cat-design',
    user_id: DEMO_USER_ID,
    name: 'Design',
    color: '#3B82F6',
    created_at: isoOffset(-30),
  };
  const catOps: Category = {
    id: 'cat-ops',
    user_id: DEMO_USER_ID,
    name: 'Operations',
    color: '#10B981',
    created_at: isoOffset(-30),
  };
  const catGrowth: Category = {
    id: 'cat-growth',
    user_id: DEMO_USER_ID,
    name: 'Growth',
    color: '#F59E0B',
    created_at: isoOffset(-30),
  };

  const projPlatform: Project = {
    id: 'proj-platform',
    user_id: DEMO_USER_ID,
    name: 'Core Platform v2.4',
    description: 'Workspace architecture, keyboard workflows, and client-side state performance.',
    color: '#8B5CF6',
    status: 'active',
    created_at: isoOffset(-18),
    updated_at: ts,
  };

  const projDesignSystem: Project = {
    id: 'proj-design',
    user_id: DEMO_USER_ID,
    name: 'Design System Audit',
    description: 'WCAG AA contrast tokens, dark/light surfaces, and responsive data tables.',
    color: '#3B82F6',
    status: 'active',
    created_at: isoOffset(-12),
    updated_at: ts,
  };

  const projLaunch: Project = {
    id: 'proj-launch',
    user_id: DEMO_USER_ID,
    name: 'Q4 Product Launch',
    description: 'Onboarding polish, release documentation, and interactive analytics rollout.',
    color: '#10B981',
    status: 'active',
    created_at: isoOffset(-25),
    updated_at: ts,
  };

  const tasks: Task[] = [
    {
      id: 'task-1',
      user_id: DEMO_USER_ID,
      project_id: projPlatform.id,
      category_id: catEng.id,
      title: 'Refine Kanban drag-and-drop keyboard accessibility',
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
      id: 'task-2',
      user_id: DEMO_USER_ID,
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
      id: 'task-3',
      user_id: DEMO_USER_ID,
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
      id: 'task-4',
      user_id: DEMO_USER_ID,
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
      id: 'task-5',
      user_id: DEMO_USER_ID,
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
      id: 'task-6',
      user_id: DEMO_USER_ID,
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
      id: 'task-7',
      user_id: DEMO_USER_ID,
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
      id: 'task-8',
      user_id: DEMO_USER_ID,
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
      id: 'act-1',
      user_id: DEMO_USER_ID,
      task_id: tasks[5].id,
      project_id: projPlatform.id,
      action: 'task_completed',
      entity_title: tasks[5].title,
      metadata: {},
      created_at: isoOffset(0),
    },
    {
      id: 'act-2',
      user_id: DEMO_USER_ID,
      task_id: tasks[0].id,
      project_id: projPlatform.id,
      action: 'task_moved',
      entity_title: tasks[0].title,
      metadata: { to: 'in_progress' },
      created_at: isoOffset(-1),
    },
    {
      id: 'act-3',
      user_id: DEMO_USER_ID,
      task_id: tasks[3].id,
      project_id: projPlatform.id,
      action: 'task_completed',
      entity_title: tasks[3].title,
      metadata: {},
      created_at: isoOffset(-1),
    },
    {
      id: 'act-4',
      user_id: DEMO_USER_ID,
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
      id: DEMO_USER_ID,
      email: 'alex.morgan@taskflow.app',
      full_name: 'Alex Morgan',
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

export function createEmptyWorkspace(current?: WorkspaceData): WorkspaceData {
  const ts = nowIso();
  return {
    profile: current?.profile ?? {
      id: DEMO_USER_ID,
      email: 'alex.morgan@taskflow.app',
      full_name: 'Alex Morgan',
      avatar_url: null,
      role: 'Product Lead',
      language: 'en',
      theme: 'dark',
      notifications_enabled: true,
      email_digest: true,
      deadline_reminders: true,
      created_at: ts,
      updated_at: ts,
    },
    projects: [],
    categories: current?.categories?.length
      ? current.categories
      : createSeedWorkspace().categories,
    tasks: [],
    activityLogs: [],
  };
}

function readStorage(): WorkspaceData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedWorkspace();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw) as WorkspaceData;
  } catch {
    const seeded = createSeedWorkspace();
    return seeded;
  }
}

function writeStorage(data: WorkspaceData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function prependLog(
  data: WorkspaceData,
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
    user_id: DEMO_USER_ID,
    task_id: payload.task_id ?? null,
    project_id: payload.project_id ?? null,
    action: payload.action,
    entity_title: payload.entity_title,
    metadata: payload.metadata ?? {},
    created_at: nowIso(),
  };
  return [entry, ...data.activityLogs].slice(0, 40);
}

export const workspaceService = {
  loadWorkspace(): WorkspaceData {
    return readStorage();
  },

  resetToSample(): WorkspaceData {
    const seeded = createSeedWorkspace();
    writeStorage(seeded);
    return seeded;
  },

  clearAll(): WorkspaceData {
    const empty = createEmptyWorkspace(readStorage());
    writeStorage(empty);
    return empty;
  },

  createTask(input: TaskInput): WorkspaceData {
    const data = readStorage();
    const ts = nowIso();
    const task: Task = {
      id: createId(),
      user_id: DEMO_USER_ID,
      project_id: input.project_id || null,
      category_id: input.category_id || null,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      status: input.status,
      priority: input.priority,
      due_date: input.due_date || null,
      completed_at: input.status === 'completed' ? ts : null,
      position: data.tasks.filter((t) => t.status === input.status).length,
      created_at: ts,
      updated_at: ts,
    };
    const next: WorkspaceData = {
      ...data,
      tasks: [task, ...data.tasks],
      activityLogs: prependLog(data, {
        action: 'task_created',
        entity_title: task.title,
        task_id: task.id,
        project_id: task.project_id,
      }),
    };
    writeStorage(next);
    return next;
  },

  updateTask(
    taskId: string,
    updates: Partial<TaskInput> & { position?: number; completed_at?: string | null },
    actionType = 'task_updated'
  ): WorkspaceData {
    const data = readStorage();
    const ts = nowIso();
    let updatedTask: Task | null = null;

    const tasks = data.tasks.map((t) => {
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

    if (!updatedTask) return data;

    const target = updatedTask as Task;
    const next: WorkspaceData = {
      ...data,
      tasks,
      activityLogs: prependLog(data, {
        action: updates.status === 'completed' ? 'task_completed' : actionType,
        entity_title: target.title,
        task_id: target.id,
        project_id: target.project_id,
      }),
    };
    writeStorage(next);
    return next;
  },

  moveTask(taskId: string, status: TaskStatus, position: number): WorkspaceData {
    return this.updateTask(
      taskId,
      { status, position },
      status === 'completed' ? 'task_completed' : 'task_moved'
    );
  },

  deleteTask(task: Task): WorkspaceData {
    const data = readStorage();
    const next: WorkspaceData = {
      ...data,
      tasks: data.tasks.filter((t) => t.id !== task.id),
      activityLogs: prependLog(data, {
        action: 'task_deleted',
        entity_title: task.title,
      }),
    };
    writeStorage(next);
    return next;
  },

  createProject(input: ProjectInput): WorkspaceData {
    const data = readStorage();
    const ts = nowIso();
    const project: Project = {
      id: createId(),
      user_id: DEMO_USER_ID,
      name: input.name.trim(),
      description: input.description?.trim() || null,
      color: input.color,
      status: input.status,
      created_at: ts,
      updated_at: ts,
    };
    const next: WorkspaceData = {
      ...data,
      projects: [project, ...data.projects],
      activityLogs: prependLog(data, {
        action: 'project_created',
        entity_title: project.name,
        project_id: project.id,
      }),
    };
    writeStorage(next);
    return next;
  },

  updateProject(projectId: string, updates: Partial<ProjectInput>): WorkspaceData {
    const data = readStorage();
    const ts = nowIso();
    let updatedProject: Project | null = null;
    const projects = data.projects.map((p) => {
      if (p.id !== projectId) return p;
      updatedProject = { ...p, ...updates, updated_at: ts };
      return updatedProject;
    });
    if (!updatedProject) return data;

    const target = updatedProject as Project;
    const next: WorkspaceData = {
      ...data,
      projects,
      activityLogs: prependLog(data, {
        action: 'project_updated',
        entity_title: target.name,
        project_id: target.id,
      }),
    };
    writeStorage(next);
    return next;
  },

  deleteProject(project: Project): WorkspaceData {
    const data = readStorage();
    const next: WorkspaceData = {
      ...data,
      projects: data.projects.filter((p) => p.id !== project.id),
      tasks: data.tasks.map((t) => (t.project_id === project.id ? { ...t, project_id: null } : t)),
      activityLogs: prependLog(data, {
        action: 'project_deleted',
        entity_title: project.name,
      }),
    };
    writeStorage(next);
    return next;
  },

  createCategory(input: CategoryInput): WorkspaceData {
    const data = readStorage();
    const category: Category = {
      id: createId(),
      user_id: DEMO_USER_ID,
      name: input.name.trim(),
      color: input.color,
      created_at: nowIso(),
    };
    const next: WorkspaceData = {
      ...data,
      categories: [...data.categories, category],
      activityLogs: prependLog(data, {
        action: 'category_created',
        entity_title: category.name,
      }),
    };
    writeStorage(next);
    return next;
  },

  deleteCategory(categoryId: string): WorkspaceData {
    const data = readStorage();
    const next: WorkspaceData = {
      ...data,
      categories: data.categories.filter((c) => c.id !== categoryId),
      tasks: data.tasks.map((t) => (t.category_id === categoryId ? { ...t, category_id: null } : t)),
    };
    writeStorage(next);
    return next;
  },

  updateProfile(updates: Partial<Profile>): WorkspaceData {
    const data = readStorage();
    const next: WorkspaceData = {
      ...data,
      profile: {
        ...data.profile,
        ...updates,
        updated_at: nowIso(),
      },
    };
    writeStorage(next);
    return next;
  },
};
