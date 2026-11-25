import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';

export function AdminLoginPage() {
  const { navigate } = useRouter();
  const { isAuthenticated, login, demoLogin, settings } = useStore();

  const [email, setEmail] = useState(import.meta.env.DEV ? settings.adminEmail : '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepConnected, setKeepConnected] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await login(email, password, keepConnected);
      if (result.ok) {
        navigate('/admin');
      } else {
        setError(result.error ?? 'Credenciais inválidas.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoAccess = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await demoLogin();
      navigate('/admin');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#111111] px-4 py-12 text-white">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 transition-colors hover:text-amber-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Voltar para a vitrine</span>
          </a>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-500" />
            Acesso Exclusivo
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 shadow-2xl">
          {/* Card Header */}
          <div className="border-b border-neutral-800 bg-[#111111] px-6 py-6 sm:px-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-400">
                <Lock className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-lg font-bold tracking-wider text-white">
                  PORTA <span className="text-amber-500">EM</span> PORTA
                </p>
                <p className="text-xs text-neutral-400">Painel Administrativo do Lojista</p>
              </div>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4 px-6 py-6 sm:px-8">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs leading-relaxed text-red-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold text-neutral-300"
              >
                E-mail do Lojista
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@portaemporta.com.br"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:border-amber-500"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold text-neutral-300"
              >
                Senha
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite sua senha de acesso"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-900 py-2.5 pl-3.5 pr-11 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-neutral-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs text-neutral-300">
              <input
                type="checkbox"
                checked={keepConnected}
                onChange={(e) => setKeepConnected(e.target.checked)}
                className="h-4 w-4 accent-amber-500"
              />
              <span>Manter conectado neste navegador</span>
            </label>

            <div className="space-y-2.5 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-neutral-950 transition-colors hover:bg-amber-400 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{submitting ? 'Autenticando...' : 'Entrar no Painel'}</span>
              </button>

              {import.meta.env.DEV && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleDemoAccess}
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-neutral-200 transition-colors hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <span>Acesso Rápido (Ambiente Dev)</span>
                </button>
              )}
            </div>
          </form>

          <div className="border-t border-neutral-800 bg-[#111111] px-6 py-4 text-center sm:px-8">
            {import.meta.env.DEV && (
              <p className="mb-1 text-[11px] leading-relaxed text-neutral-400">
                Dev: <span className="font-mono text-neutral-200">{settings.adminEmail}</span> · Senha:{' '}
                <span className="font-mono text-neutral-200">porta123</span>
              </p>
            )}
            <p className="text-[11px] text-neutral-500">
              Acesso único e exclusivo da gestão PORTA EM PORTA (Protegido por Supabase Auth).
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
