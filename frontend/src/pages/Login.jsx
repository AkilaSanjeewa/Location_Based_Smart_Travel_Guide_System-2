import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ApiError } from '../lib/api.js';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    const e = email.trim();
    if (!e) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) next.email = 'Enter a valid email.';
    if (!password) next.password = 'Password is required.';
    return next;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const nextErrors = validate();
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      // ✅ Always go to home after login
      const to = location.state?.from?.pathname;
      navigate(to && to !== '/login' && to !== '/register' ? to : '/', { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 422 && err.data?.details) {
        const details = Array.isArray(err.data.details) ? err.data.details : [];
        const mapped = {};
        for (const d of details) {
          if (d?.field && d?.message) mapped[d.field] = d.message;
        }
        setFieldErrors(mapped);
        setError(err.data.error || 'Validation failed.');
      } else {
        setError(err instanceof ApiError ? err.message : 'Login failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Left panel — photo ───────────────────────────────── */}
      <div
        className="hidden lg:flex lg:w-1/2 xl:w-3/5 relative flex-col justify-end p-12 bg-cover bg-center"
        style={{ backgroundImage: "url('/assets/Parakrama-Samudraya-Polonnaruwa-sunset-2.jpg')" }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/10" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur px-3 py-1 text-xs font-semibold text-white mb-4">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Polonnaruwa, Sri Lanka
          </div>
          <h2 className="text-4xl font-bold text-white leading-tight">
            Explore the<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-400">
              Ancient Kingdom
            </span>
          </h2>
          <p className="mt-3 text-slate-300 text-base max-w-sm">
            Discover UNESCO heritage sites, wild elephants and serene ancient lakes — all in one destination.
          </p>

          {/* Stat chips */}
          <div className="mt-6 flex flex-wrap gap-3">
            {[
              { label: '12th Century', icon: '🏛️' },
              { label: 'UNESCO Heritage', icon: '🌍' },
              { label: 'Wild Elephants', icon: '🐘' },
            ].map((s) => (
              <div
                key={s.label}
                className="flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 backdrop-blur px-4 py-2 text-sm text-white font-medium"
              >
                <span>{s.icon}</span>
                {s.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right panel — form ───────────────────────────────── */}
      <div className="flex flex-1 flex-col justify-center px-6 py-12 lg:px-12 bg-slate-950">
        {/* Logo */}
        <div className="mb-8">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20 text-lg">
              T
            </span>
            <span className="text-white font-semibold text-lg group-hover:text-amber-300 transition">
              Tourism
            </span>
          </Link>
        </div>

        <div className="max-w-sm w-full">
          <h1 className="text-3xl font-bold text-white tracking-tight">Welcome back</h1>
          <p className="mt-2 text-slate-400 text-sm">
            Sign in to continue your journey.
          </p>

          <form className="mt-8 space-y-5" onSubmit={onSubmit} noValidate>
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Email address
              </label>
              <input
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={fieldErrors.email ? 'true' : 'false'}
                className={[
                  'w-full rounded-xl border bg-slate-900 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition',
                  fieldErrors.email
                    ? 'border-rose-500/60 focus:border-rose-400'
                    : 'border-slate-700 focus:border-amber-400/60',
                ].join(' ')}
              />
              {fieldErrors.email && (
                <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={fieldErrors.password ? 'true' : 'false'}
                  className={[
                    'w-full rounded-xl border bg-slate-900 px-4 py-3 pr-11 text-sm text-white placeholder:text-slate-500 outline-none transition',
                    fieldErrors.password
                      ? 'border-rose-500/60 focus:border-rose-400'
                      : 'border-slate-700 focus:border-amber-400/60',
                  ].join(' ')}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-xs font-medium transition"
                >
                  {showPw ? 'Hide' : 'Show'}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.password}</p>
              )}
            </div>

            {/* Global error */}
            {error && (
              <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-110 disabled:opacity-60 transition"
            >
              {submitting ? 'Signing in…' : 'Sign in →'}
            </button>

            <p className="text-center text-sm text-slate-400">
              No account?{' '}
              <Link to="/register" className="font-semibold text-amber-300 hover:text-amber-200 transition">
                Create one
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
