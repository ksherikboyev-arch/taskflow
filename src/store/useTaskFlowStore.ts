import { create } from 'zustand';
import { workspaceService } from '../services/workspaceService';
import {
  ActivityLog,
  AppLanguage,
  Category,
  CategoryInput,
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
const DEMO_AUTH_KEY = 'taskflow_demo_signed_in_v1';

interface TaskFlowState {
  initialized: boolean;
  loadingData: boolean;
  isAuthenticated: boolean;
  profile: Profile | null;
  projects: Project[];
  categories: Category[];
  tasks: Task[];
  activityLogs: ActivityLog[];
  theme: ThemeMode;
  language: AppLanguage;

  initializeWorkspace: () => void;
  demoSignIn: (email?: string, fullName?: string) => void;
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
  localStorage.setItem(THEME_STORAGE_KEY, theme);
}

const initialTheme: ThemeMode =
  typeof window !== 'undefined' && localStorage.getItem(THEME_STORAGE_KEY) === 'light'
    ? 'light'
    : 'dark';

const initialLang: AppLanguage =
  typeof window !== 'undefined' && localStorage.getItem(LANG_STORAGE_KEY) === 'uz'
    ? 'uz'
    : 'en';

const initialSignedIn =
  typeof window !== 'undefined'
    ? localStorage.getItem(DEMO_AUTH_KEY) !== 'false'
    : true;

applyThemeToDom(initialTheme);

export const useTaskFlowStore = create<TaskFlowState>((set) => ({
  initialized: false,
  loadingData: false,
  isAuthenticated: initialSignedIn,
  profile: null,
  projects: [],
  categories: [],
  tasks: [],
  activityLogs: [],
  theme: initialTheme,
  language: initialLang,

  initializeWorkspace: () => {
    const data = workspaceService.loadWorkspace();
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    const nextTheme =
      storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : data.profile.theme;
    const storedLang = localStorage.getItem(LANG_STORAGE_KEY);
    const nextLang =
      storedLang === 'uz' || storedLang === 'en' ? storedLang : data.profile.language;

    applyThemeToDom(nextTheme);
    localStorage.setItem(LANG_STORAGE_KEY, nextLang);

    set({
      initialized: true,
      profile: data.profile,
      projects: data.projects,
      categories: data.categories,
      tasks: data.tasks,
      activityLogs: data.activityLogs,
      theme: nextTheme,
      language: nextLang,
    });
  },

  demoSignIn: (email, fullName) => {
    localStorage.setItem(DEMO_AUTH_KEY, 'true');
    const updates: Partial<Profile> = {};
    if (email && email.trim()) updates.email = email.trim();
    if (fullName && fullName.trim()) updates.full_name = fullName.trim();

    const data =
      Object.keys(updates).length > 0
        ? workspaceService.updateProfile(updates)
        : workspaceService.loadWorkspace();

    set({
      isAuthenticated: true,
      profile: data.profile,
      projects: data.projects,
      categories: data.categories,
      tasks: data.tasks,
      activityLogs: data.activityLogs,
    });
  },

  signOut: () => {
    localStorage.setItem(DEMO_AUTH_KEY, 'false');
    set({ isAuthenticated: false });
  },

  setTheme: (theme) => {
    applyThemeToDom(theme);
    const data = workspaceService.updateProfile({ theme });
    set({ theme, profile: data.profile });
  },

  setLanguage: (language) => {
    localStorage.setItem(LANG_STORAGE_KEY, language);
    const data = workspaceService.updateProfile({ language });
    set({ language, profile: data.profile });
  },

  updateProfile: (updates) => {
    const data = workspaceService.updateProfile(updates);
    set({ profile: data.profile });
  },

  createTask: (input) => {
    const data = workspaceService.createTask(input);
    set({ tasks: data.tasks, activityLogs: data.activityLogs });
  },

  updateTask: (taskId, updates) => {
    const data = workspaceService.updateTask(taskId, updates);
    set({ tasks: data.tasks, activityLogs: data.activityLogs });
  },

  moveTask: (taskId, status, position) => {
    const data = workspaceService.moveTask(taskId, status, position);
    set({ tasks: data.tasks, activityLogs: data.activityLogs });
  },

  deleteTask: (task) => {
    const data = workspaceService.deleteTask(task);
    set({ tasks: data.tasks, activityLogs: data.activityLogs });
  },

  createProject: (input) => {
    const data = workspaceService.createProject(input);
    set({ projects: data.projects, activityLogs: data.activityLogs });
  },

  updateProject: (projectId, updates) => {
    const data = workspaceService.updateProject(projectId, updates);
    set({ projects: data.projects, activityLogs: data.activityLogs });
  },

  deleteProject: (project) => {
    const data = workspaceService.deleteProject(project);
    set({
      projects: data.projects,
      tasks: data.tasks,
      activityLogs: data.activityLogs,
    });
  },

  createCategory: (input) => {
    const data = workspaceService.createCategory(input);
    set({ categories: data.categories, activityLogs: data.activityLogs });
  },

  deleteCategory: (categoryId) => {
    const data = workspaceService.deleteCategory(categoryId);
    set({ categories: data.categories, tasks: data.tasks });
  },

  resetSampleData: () => {
    const data = workspaceService.resetToSample();
    set({
      projects: data.projects,
      categories: data.categories,
      tasks: data.tasks,
      activityLogs: data.activityLogs,
    });
  },

  clearWorkspaceData: () => {
    const data = workspaceService.clearAll();
    set({
      projects: data.projects,
      categories: data.categories,
      tasks: data.tasks,
      activityLogs: data.activityLogs,
    });
  },
}));
