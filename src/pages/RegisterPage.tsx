import { FormEvent, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Moon, Sun } from 'lucide-react';
import { BrandMark } from '../components/common/BrandMark';
import { useI18n } from '../hooks/useI18n';
import { isValidEmail } from '../services/workspaceService';
import { useTaskFlowStore } from '../store/useTaskFlowStore';

export function RegisterPage() {
  const { t, language } = useI18n();
  const navigate = useNavigate();

  const isAuthenticated = useTaskFlowStore((s) => s.isAuthenticated);
  const currentAccount = useTaskFlowStore((s) => s.currentAccount);
  const authLoading = useTaskFlowStore((s) => s.authLoading);
  const theme = useTaskFlowStore((s) => s.theme);
  const setTheme = useTaskFlowStore((s) => s.setTheme);
  const setLanguage = useTaskFlowStore((s) => s.setLanguage);
  const registerAccount = useTaskFlowStore((s) => s.registerAccount);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated && currentAccount) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError(t.auth.errFullNameRequired);
      return;
    }
    if (!email.trim() || !isValidEmail(email)) {
      setError(t.auth.errEmailInvalid);
      return;
    }
    if (!password) {
      setError(t.auth.errPasswordRequired);
      return;
    }
    if (password.length < 6) {
      setError(t.auth.errPasswordMin);
      return;
    }

    try {
      await registerAccount({ fullName, email, password });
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
              {t.auth.createAccount}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              {t.auth.registerSubtitle}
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

          <form onSubmit={handleRegister} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="register-fullname"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.auth.fullName}
              </label>
              <input
                id="register-fullname"
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Morgan"
                className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 focus:border-[#8B5CF6]"
              />
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.auth.email}
              </label>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 focus:border-[#8B5CF6]"
              />
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.auth.password}
              </label>
              <input
                id="register-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0B0F] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 focus:border-[#8B5CF6]"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors disabled:opacity-60"
            >
              <span>{authLoading ? t.auth.creatingAccount : t.auth.signUp}</span>
              {!authLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 text-center leading-relaxed">
            {t.auth.demoNotice}
          </p>

          <div className="mt-5 pt-5 border-t border-slate-200 dark:border-white/[0.08] text-center text-xs text-slate-500 dark:text-slate-400">
            {t.auth.hasAccount}{' '}
            <Link to="/login" className="font-medium text-[#8B5CF6] hover:text-[#7C3AED]">
              {t.auth.signIn}
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
