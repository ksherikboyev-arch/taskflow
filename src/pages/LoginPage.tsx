import { FormEvent, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Moon, Sun } from 'lucide-react';
import { BrandMark } from '../components/common/BrandMark';
import { useI18n } from '../hooks/useI18n';
import { isValidEmail } from '../services/workspaceService';
import { useTaskFlowStore } from '../store/useTaskFlowStore';

export function LoginPage() {
  const { t, language } = useI18n();
  const navigate = useNavigate();

  const isAuthenticated = useTaskFlowStore((s) => s.isAuthenticated);
  const currentAccount = useTaskFlowStore((s) => s.currentAccount);
  const authLoading = useTaskFlowStore((s) => s.authLoading);
  const theme = useTaskFlowStore((s) => s.theme);
  const setTheme = useTaskFlowStore((s) => s.setTheme);
  const setLanguage = useTaskFlowStore((s) => s.setLanguage);
  const signIn = useTaskFlowStore((s) => s.signIn);
  const resetLocalPassword = useTaskFlowStore((s) => s.resetLocalPassword);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  if (isAuthenticated && currentAccount) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!email.trim() || !isValidEmail(email)) {
      setError(t.auth.errEmailInvalid);
      return;
    }

    if (resetMode) {
      if (!newPassword) {
        setError(t.auth.errPasswordRequired);
        return;
      }
      if (newPassword.length < 6) {
        setError(t.auth.errPasswordMin);
        return;
      }
      try {
        await resetLocalPassword({ email, newPassword });
        setMessage(t.auth.resetSent);
        setPassword('');
        setNewPassword('');
        setResetMode(false);
      } catch (err) {
        setError((err as Error).message);
      }
      return;
    }

    if (!password) {
      setError(t.auth.errPasswordRequired);
      return;
    }

    try {
      await signIn({ email, password });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FB] dark:bg-[#0B0B0F] text-slate-900 dark:text-slate-100">
      <header className="h-16 px-6 flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <BrandMark className="w-7 h-7" />
          <span className="font-display text-lg font-semibold tracking-tight">{t.brand}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLanguage(language === 'en' ? 'uz' : 'en')}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121218] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            {language === 'en' ? 'EN' : 'UZ'}
          </button>
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle theme"
            className="p-2 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121218] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-xl bg-white dark:bg-[#121218] border border-slate-200 dark:border-white/[0.08] p-7 shadow-sm">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {resetMode ? t.auth.resetPassword : t.auth.welcomeBack}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              {resetMode ? t.auth.resetSubtitle : t.auth.signInSubtitle}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 px-3.5 py-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400"
            >
              {error}
            </div>
          )}

          {message && (
            <div
              role="status"
              className="mb-4 px-3.5 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-600 dark:text-emerald-400"
            >
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.auth.email}
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 focus:border-[#8B5CF6]"
              />
            </div>

            {!resetMode ? (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    {t.auth.password}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetMode(true);
                      setError(null);
                      setMessage(null);
                    }}
                    className="text-xs font-medium text-[#8B5CF6] hover:text-[#7C3AED] transition-colors"
                  >
                    {t.auth.forgotPassword}
                  </button>
                </div>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 focus:border-[#8B5CF6]"
                />
              </div>
            ) : (
              <div>
                <label
                  htmlFor="reset-new-password"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {t.auth.newPassword}
                </label>
                <input
                  id="reset-new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 focus:border-[#8B5CF6]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors disabled:opacity-60"
            >
              <span>
                {authLoading
                  ? resetMode
                    ? t.auth.updatingPassword
                    : t.auth.signingIn
                  : resetMode
                    ? t.auth.updatePassword
                    : t.auth.signIn}
              </span>
              {!resetMode && !authLoading && <ArrowRight className="w-4 h-4" />}
            </button>

            {resetMode && (
              <button
                type="button"
                onClick={() => {
                  setResetMode(false);
                  setError(null);
                  setMessage(null);
                }}
                className="w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              >
                {t.auth.backToLogin}
              </button>
            )}
          </form>

          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 text-center leading-relaxed">
            {t.auth.demoNotice}
          </p>

          <div className="mt-5 pt-5 border-t border-slate-200 dark:border-white/[0.08] text-center text-xs text-slate-500 dark:text-slate-400">
            {t.auth.noAccount}{' '}
            <Link to="/register" className="font-medium text-[#8B5CF6] hover:text-[#7C3AED]">
              {t.auth.signUp}
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
