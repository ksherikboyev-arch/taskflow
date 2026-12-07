import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Moon, RotateCcw, Sparkles, Sun } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { useTaskFlowStore } from '../store/useTaskFlowStore';

export function SettingsPage() {
  const { t, language } = useI18n();
  const navigate = useNavigate();

  const profile = useTaskFlowStore((s) => s.profile);
  const theme = useTaskFlowStore((s) => s.theme);
  const setTheme = useTaskFlowStore((s) => s.setTheme);
  const setLanguage = useTaskFlowStore((s) => s.setLanguage);
  const updateProfile = useTaskFlowStore((s) => s.updateProfile);
  const resetSampleData = useTaskFlowStore((s) => s.resetSampleData);
  const clearWorkspaceData = useTaskFlowStore((s) => s.clearWorkspaceData);
  const signOut = useTaskFlowStore((s) => s.signOut);

  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setFullName(profile?.full_name || '');
    setRole(profile?.role || 'Product Lead');
  }, [profile]);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    updateProfile({
      full_name: fullName.trim() || profile?.full_name || 'Workspace Member',
      role: role.trim() || 'Product Lead',
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const toggleNotificationPref = (
    field: 'notifications_enabled' | 'email_digest' | 'deadline_reminders',
    value: boolean
  ) => {
    updateProfile({ [field]: value });
  };

  const handleSignOut = () => {
    signOut();
    navigate('/login');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {t.settings.title}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.settings.subtitle}</p>
      </div>

      {/* Profile Settings */}
      <section className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-6">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
          {t.settings.profileSection}
        </h2>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="settings-fullname"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.settings.fullName}
              </label>
              <input
                id="settings-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
              />
            </div>

            <div>
              <label
                htmlFor="settings-role"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.settings.role}
              </label>
              <input
                id="settings-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="settings-email"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              {t.settings.email}
            </label>
            <input
              id="settings-email"
              type="email"
              disabled
              value={profile?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-100 dark:bg-[#0B0B0F]/60 border border-slate-200 dark:border-white/[0.06] text-slate-500 dark:text-slate-400 cursor-not-allowed"
            />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-medium bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
            >
              {t.settings.saveProfile}
            </button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <Check className="w-3.5 h-3.5" />
                {t.settings.saved}
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Appearance & Language */}
      <section className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-6 space-y-5">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          {t.settings.appearanceSection}
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-sm text-slate-700 dark:text-slate-300">{t.settings.themeLabel}</span>
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.08] self-start">
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                theme === 'dark'
                  ? 'bg-white dark:bg-[#1E1E2A] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>{t.settings.darkMode}</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                theme === 'light'
                  ? 'bg-white dark:bg-[#1E1E2A] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>{t.settings.lightMode}</span>
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-sm text-slate-700 dark:text-slate-300">
            {t.settings.languageLabel}
          </span>
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.08] self-start">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                language === 'en'
                  ? 'bg-white dark:bg-[#1E1E2A] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('uz')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                language === 'uz'
                  ? 'bg-white dark:bg-[#1E1E2A] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              O‘zbekcha
            </button>
          </div>
        </div>
      </section>

      {/* Notification Preferences */}
      <section className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          {t.settings.notificationsSection}
        </h2>

        {(
          [
            {
              key: 'notifications_enabled',
              label: t.settings.enableNotifications,
              checked: profile?.notifications_enabled ?? true,
            },
            {
              key: 'email_digest',
              label: t.settings.emailDigest,
              checked: profile?.email_digest ?? true,
            },
            {
              key: 'deadline_reminders',
              label: t.settings.deadlineReminders,
              checked: profile?.deadline_reminders ?? true,
            },
          ] as const
        ).map((item, idx) => (
          <div
            key={item.key}
            className={`flex items-center justify-between gap-4 ${
              idx > 0 ? 'pt-3.5 border-t border-slate-200 dark:border-white/[0.06]' : ''
            }`}
          >
            <span className="text-sm text-slate-700 dark:text-slate-300">{item.label}</span>
            <button
              type="button"
              role="switch"
              aria-checked={item.checked}
              onClick={() => toggleNotificationPref(item.key, !item.checked)}
              className={`relative w-10 h-6 rounded-full transition-colors shrink-0 ${
                item.checked ? 'bg-[#8B5CF6]' : 'bg-slate-300 dark:bg-white/[0.12]'
              }`}
            >
              <span
                className={`block w-4 h-4 rounded-full bg-white transition-transform transform ${
                  item.checked ? 'translate-x-5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        ))}
      </section>

      {/* Workspace & Storage */}
      <section className="rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          {t.settings.accountSection}
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
          <span className="text-slate-500 dark:text-slate-400">{t.settings.storageLabel}</span>
          <span className="font-medium text-slate-900 dark:text-slate-100">
            {t.settings.storageValue}
          </span>
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-white/[0.06] flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={resetSampleData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/[0.1] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#8B5CF6]" />
            <span>{t.settings.restoreSample}</span>
          </button>

          <button
            type="button"
            onClick={clearWorkspaceData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/[0.1] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.settings.clearWorkspace}</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="ml-auto px-3.5 py-2 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            {t.settings.signOut}
          </button>
        </div>
      </section>
    </div>
  );
}
