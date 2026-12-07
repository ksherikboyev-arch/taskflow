import { create } from 'zustand';
import { authService, WorkspaceData, workspaceService } from '../services/workspaceService';
import {
  ActivityLog,
  AppLanguage,
  Category,
  CategoryInput,
  LocalAccount,
  Profile,
  Project,
  ProjectInput,
  Task,
  TaskInput,
  TaskStatus,
  ThemeMode,
} from '../types';

const THEME_STORAGE_KEY = 'taskflow_theme_v1';
const LANG_STORAGE_KEY = 'taskflow_lang_v1';

interface TaskFlowState {
  initialized: boolean;
  authLoading: boolean;
  isAuthenticated: boolean;
  currentAccount: LocalAccount | null;
  profile: Profile | null;
  projects: Project[];
  categories: Category[];
  tasks: Task[];
  activityLogs: ActivityLog[];
  theme: ThemeMode;
  language: AppLanguage;

  initializeWorkspace: () => void;
  registerAccount: (input: { fullName: string; email: string; password: string }) => Promise<void>;
  signIn: (input: { email: string; password: string }) => Promise<void>;
  resetLocalPassword: (input: { email: string; newPassword: string }) => Promise<void>;
  signOut: () => void;

  setTheme: (theme: ThemeMode) => void;
  setLanguage: (lang: AppLanguage) => void;
  updateProfile: (updates: Partial<Profile>) => void;

  createTask: (input: TaskInput) => void;
  updateTask: (taskId: string, updates: Partial<TaskInput>) => void;
  moveTask: (taskId: string, status: TaskStatus, position: number) => void;
  deleteTask: (task: Task) => void;

  createProject: (input: ProjectInput) => void;
  updateProject: (projectId: string, updates: Partial<ProjectInput>) => void;
  deleteProject: (project: Project) => void;

  createCategory: (input: CategoryInput) => void;
  deleteCategory: (categoryId: string) => void;

  resetSampleData: () => void;
  clearWorkspaceData: () => void;
}

function applyThemeToDom(theme: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

function readPreference(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

const initialTheme: ThemeMode =
  typeof window !== 'undefined' && readPreference(THEME_STORAGE_KEY) === 'light'
    ? 'light'
    : 'dark';

const initialLang: AppLanguage =
  typeof window !== 'undefined' && readPreference(LANG_STORAGE_KEY) === 'uz' ? 'uz' : 'en';

applyThemeToDom(initialTheme);

function snapshotWorkspace(state: TaskFlowState): WorkspaceData | null {
  if (!state.profile) return null;
  return {
    profile: state.profile,
    projects: state.projects,
    categories: state.categories,
    tasks: state.tasks,
    activityLogs: state.activityLogs,
  };
}

export const useTaskFlowStore = create<TaskFlowState>((set, get) => ({
  initialized: false,
  authLoading: false,
  isAuthenticated: false,
  currentAccount: null,
  profile: null,
  projects: [],
  categories: [],
  tasks: [],
  activityLogs: [],
  theme: initialTheme,
  language: initialLang,

  initializeWorkspace: () => {
    const restored = authService.restoreSession();
    if (!restored) {
      set({
        initialized: true,
        isAuthenticated: false,
        currentAccount: null,
        profile: null,
        projects: [],
        categories: [],
        tasks: [],
        activityLogs: [],
      });
      return;
    }

    const { account, workspace } = restored;
    const storedTheme = readPreference(THEME_STORAGE_KEY);
    const nextTheme =
      storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : workspace.profile.theme;
    const storedLang = readPreference(LANG_STORAGE_KEY);
    const nextLang =
      storedLang === 'uz' || storedLang === 'en' ? storedLang : workspace.profile.language;

    applyThemeToDom(nextTheme);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage errors
    }

    set({
      initialized: true,
      isAuthenticated: true,
      currentAccount: account,
      profile: workspace.profile,
      projects: workspace.projects,
      categories: workspace.categories,
      tasks: workspace.tasks,
      activityLogs: workspace.activityLogs,
      theme: nextTheme,
      language: nextLang,
    });
  },

  registerAccount: async ({ fullName, email, password }) => {
    set({ authLoading: true });
    try {
      const { account, workspace } = await authService.registerAccount({
        fullName,
        email,
        password,
      });

      const currentTheme = get().theme;
      const currentLang = get().language;
      const synced = workspaceService.updateProfile(account.id, workspace, {
        theme: currentTheme,
        language: currentLang,
      });

      set({
        isAuthenticated: true,
        currentAccount: account,
        profile: synced.profile,
        projects: synced.projects,
        categories: synced.categories,
        tasks: synced.tasks,
        activityLogs: synced.activityLogs,
      });
    } finally {
      set({ authLoading: false });
    }
  },

  signIn: async ({ email, password }) => {
    set({ authLoading: true });
    try {
      const { account, workspace } = await authService.signIn({ email, password });

      const nextTheme = workspace.profile.theme || get().theme;
      const nextLang = workspace.profile.language || get().language;
      applyThemeToDom(nextTheme);
      try {
        localStorage.setItem(LANG_STORAGE_KEY, nextLang);
      } catch {
        // Ignore storage errors
      }

      set({
        isAuthenticated: true,
        currentAccount: account,
        profile: workspace.profile,
        projects: workspace.projects,
        categories: workspace.categories,
        tasks: workspace.tasks,
        activityLogs: workspace.activityLogs,
        theme: nextTheme,
        language: nextLang,
      });
    } finally {
      set({ authLoading: false });
    }
  },

  resetLocalPassword: async ({ email, newPassword }) => {
    set({ authLoading: true });
    try {
      await authService.resetLocalPassword({ email, newPassword });
    } finally {
      set({ authLoading: false });
    }
  },

  signOut: () => {
    authService.signOut();
    set({
      isAuthenticated: false,
      currentAccount: null,
      profile: null,
      projects: [],
      categories: [],
      tasks: [],
      activityLogs: [],
    });
  },

  setTheme: (theme) => {
    applyThemeToDom(theme);
    const state = get();
    const current = snapshotWorkspace(state);
    if (state.currentAccount && current) {
      const next = workspaceService.updateProfile(state.currentAccount.id, current, { theme });
      set({ theme, profile: next.profile });
    } else {
      set({ theme });
    }
  },

  setLanguage: (language) => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage errors
    }
    const state = get();
    const current = snapshotWorkspace(state);
    if (state.currentAccount && current) {
      const next = workspaceService.updateProfile(state.currentAccount.id, current, { language });
      set({ language, profile: next.profile });
    } else {
      set({ language });
    }
  },

  updateProfile: (updates) => {
    const state = get();
    const current = snapshotWorkspace(state);
    if (!state.currentAccount || !current) return;
    const next = workspaceService.updateProfile(state.currentAccount.id, current, updates);
    const updatedAccount =
      updates.full_name && state.currentAccount
        ? { ...state.currentAccount, fullName: updates.full_name }
        : state.currentAccount;
    set({ profile: next.profile, currentAccount: updatedAccount });
  },

  createTask: (input) => {
    const state = get();
    const current = snapshotWorkspace(state);
    if (!state.currentAccount || !current) return;
    const next = workspaceService.createTask(state.currentAccount.id, current, input);
    set({ tasks: next.tasks, activityLogs: next.activityLogs });
  },

  updateTask: (taskId, updates) => {
    const state = get();
    const current = snapshotWorkspace(state);
    if (!state.currentAccount || !current) return;
    const next = workspaceService.updateTask(state.currentAccount.id, current, taskId, updates);
    set({ tasks: next.tasks, activityLogs: next.activityLogs });
  },

  moveTask: (taskId, status, position) => {
    const state = get();
    const current = snapshotWorkspace(state);
    if (!state.currentAccount || !current) return;
    const next = workspaceService.moveTask(state.currentAccount.id, current, taskId, status, position);
    set({ tasks: next.tasks, activityLogs: next.activityLogs });
  },

  deleteTask: (task) => {
    const state = get();
    const current = snapshotWorkspace(state);
    if (!state.currentAccount || !current) return;
    const next = workspaceService.deleteTask(state.currentAccount.id, current, task);
    set({ tasks: next.tasks, activityLogs: next.activityLogs });
  },

  createProject: (input) => {
    const state = get();
    const current = snapshotWorkspace(state);
    if (!state.currentAccount || !current) return;
    const next = workspaceService.createProject(state.currentAccount.id, current, input);
    set({ projects: next.projects, activityLogs: next.activityLogs });
  },

  updateProject: (projectId, updates) => {
    const state = get();
    const current = snapshotWorkspace(state);
    if (!state.currentAccount || !current) return;
    const next = workspaceService.updateProject(
      state.currentAccount.id,
      current,
      projectId,
      updates
    );
    set({ projects: next.projects, activityLogs: next.activityLogs });
  },

  deleteProject: (project) => {
    const state = get();
    const current = snapshotWorkspace(state);
    if (!state.currentAccount || !current) return;
    const next = workspaceService.deleteProject(state.currentAccount.id, current, project);
    set({
      projects: next.projects,
      tasks: next.tasks,
      activityLogs: next.activityLogs,
    });
  },

  createCategory: (input) => {
    const state = get();
    const current = snapshotWorkspace(state);
    if (!state.currentAccount || !current) return;
    const next = workspaceService.createCategory(state.currentAccount.id, current, input);
    set({ categories: next.categories, activityLogs: next.activityLogs });
  },

  deleteCategory: (categoryId) => {
    const state = get();
    const current = snapshotWorkspace(state);
    if (!state.currentAccount || !current) return;
    const next = workspaceService.deleteCategory(state.currentAccount.id, current, categoryId);
    set({ categories: next.categories, tasks: next.tasks });
  },

  resetSampleData: () => {
    const state = get();
    if (!state.currentAccount) return;
    const next = workspaceService.resetToSample(state.currentAccount);
    set({
      projects: next.projects,
      categories: next.categories,
      tasks: next.tasks,
      activityLogs: next.activityLogs,
    });
  },

  clearWorkspaceData: () => {
    const state = get();
    const current = snapshotWorkspace(state);
    if (!state.currentAccount || !current) return;
    const next = workspaceService.clearAll(state.currentAccount.id, current);
    set({
      projects: next.projects,
      categories: next.categories,
      tasks: next.tasks,
      activityLogs: next.activityLogs,
    });
  },
}));
