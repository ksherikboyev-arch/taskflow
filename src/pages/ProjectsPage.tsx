import { FormEvent, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, FolderPlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { useTaskFlowStore } from '../store/useTaskFlowStore';
import { Project } from '../types';
import { ProjectModal } from '../components/projects/ProjectModal';

const CATEGORY_COLORS = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EC4899'];

export function ProjectsPage() {
  const { t } = useI18n();
  const projects = useTaskFlowStore((s) => s.projects);
  const categories = useTaskFlowStore((s) => s.categories);
  const tasks = useTaskFlowStore((s) => s.tasks);
  const createCategory = useTaskFlowStore((s) => s.createCategory);
  const deleteCategory = useTaskFlowStore((s) => s.deleteCategory);
  const deleteProject = useTaskFlowStore((s) => s.deleteProject);

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [categoryName, setCategoryName] = useState('');
  const [categoryColor, setCategoryColor] = useState('#8B5CF6');

  const projectStats = useMemo(() => {
    const stats = new Map<string, { total: number; completed: number }>();
    for (const p of projects) {
      stats.set(p.id, { total: 0, completed: 0 });
    }
    for (const task of tasks) {
      if (!task.project_id) continue;
      const entry = stats.get(task.project_id);
      if (entry) {
        entry.total += 1;
        if (task.status === 'completed') entry.completed += 1;
      }
    }
    return stats;
  }, [projects, tasks]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const task of tasks) {
      if (!task.category_id) continue;
      counts.set(task.category_id, (counts.get(task.category_id) || 0) + 1);
    }
    return counts;
  }, [tasks]);

  const handleAddCategory = (e: FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim()) return;
    createCategory({ name: categoryName.trim(), color: categoryColor });
    setCategoryName('');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {t.projects.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.projects.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProject(null);
            setProjectModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{t.projects.newProject}</span>
        </button>
      </div>

      {/* Projects Section */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          {t.projects.projectsTitle}
        </h2>

        {projects.length === 0 ? (
          <div className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] py-14 px-6 text-center">
            <FolderPlus className="w-8 h-8 text-slate-400 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-base font-medium text-slate-900 dark:text-slate-100">
              {t.projects.emptyProjects}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              {t.projects.emptyProjectsDesc}
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingProject(null);
                setProjectModalOpen(true);
              }}
              className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{t.projects.newProject}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {projects.map((project) => {
              const st = projectStats.get(project.id) || { total: 0, completed: 0 };
              const pct = st.total > 0 ? Math.round((st.completed / st.total) * 100) : 0;

              return (
                <div
                  key={project.id}
                  className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-4 hover:border-[#8B5CF6]/40 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-3 h-3 rounded-sm shrink-0"
                          style={{ backgroundColor: project.color }}
                        />
                        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {project.name}
                        </h3>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProject(project);
                            setProjectModalOpen(true);
                          }}
                          aria-label={t.projects.editProject}
                          className="p-1.5 rounded-md text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProject(project)}
                          aria-label={t.projects.deleteProject}
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        {t.projectStatus[project.status]}
                      </span>
                      <Link
                        to={`/tasks?project=${project.id}`}
                        className="inline-flex items-center gap-1 font-medium text-[#8B5CF6] hover:text-[#7C3AED]"
                      >
                        <span>{t.projects.viewTasks}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    </div>

                    {project.description && (
                      <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                        {project.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        {st.completed}/{st.total} {t.projects.completedCount}
                      </span>
                      <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                        {pct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: project.color }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Categories Section */}
      <section className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {t.projects.categoriesTitle}
          </h2>

          <form onSubmit={handleAddCategory} className="flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              placeholder={t.projects.categoryName}
              aria-label={t.projects.categoryName}
              className="px-3.5 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
            />
            <div className="flex items-center gap-1.5 px-1">
              {CATEGORY_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setCategoryColor(hex)}
                  aria-label={`Category color ${hex}`}
                  className={`w-5 h-5 rounded-full transition-transform ${
                    categoryColor === hex
                      ? 'scale-110 ring-2 ring-offset-2 ring-[#8B5CF6] dark:ring-offset-[#121218]'
                      : ''
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <button
              type="submit"
              disabled={!categoryName.trim()}
              className="px-3.5 py-2 rounded-lg text-sm font-medium bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              {t.projects.addCategory}
            </button>
          </form>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
          {categories.map((cat) => (
            <div key={cat.id} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                  {cat.name}
                </span>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {categoryCounts.get(cat.id) || 0} {t.projects.tasksCount}
                </span>
                <button
                  type="button"
                  onClick={() => deleteCategory(cat.id)}
                  aria-label={`Delete ${cat.name}`}
                  className="p-1.5 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ProjectModal
        open={projectModalOpen}
        onClose={() => {
          setProjectModalOpen(false);
          setEditingProject(null);
        }}
        project={editingProject}
      />
    </div>
  );
}
