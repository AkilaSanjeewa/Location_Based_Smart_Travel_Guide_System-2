import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError } from '../lib/api.js';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    const n = name.trim();
    const e = email.trim();
    if (!n) next.name = 'Name is required.';
    else if (n.length < 2) next.name = 'Name must be at least 2 characters.';
    if (!e) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) next.email = 'Enter a valid email.';
    if (!password) next.password = 'Password is required.';
    else if (password.length < 6) next.password = 'Password must be at least 6 characters.';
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
      await register({ name: name.trim(), email: email.trim(), password });
      // ✅ Redirect to home after successful registration
      navigate('/', { replace: true });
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
        setError(err instanceof ApiError ? err.message : 'Registration failed. Please try again.');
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
        style={{ backgroundImage: "url('/assets/things-to-do-in-Polonnaruwa-1.jpg')" }}
      >
        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-slate-950/10" />

        {/* Floating gallery thumbnails */}
        <div className="absolute top-10 right-10 flex flex-col gap-3 z-10">
          {[
            '/assets/gal-vihara-1024x683.jpg',
            '/assets/ThePolonnaruwaVatadage-857341721661428.jpg',
            '/assets/Sri-Lanka-Minneriya-National-Park-Entrance.webp',
          ].map((src, i) => (
            <div
              key={i}
              className="h-20 w-20 rounded-2xl border-2 border-white/20 bg-cover bg-center shadow-xl"
              style={{ backgroundImage: `url('${src}')` }}
            />
          ))}
        </div>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur px-3 py-1 text-xs font-semibold text-white mb-4">
            <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
            8 Destinations · Sri Lanka
          </div>
          <h2 className="text-4xl font-bold text-white leading-tight">
            Your journey<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-cyan-400">
              starts here
            </span>
          </h2>
          <p className="mt-3 text-slate-300 text-base max-w-sm">
            Join thousands of travellers exploring UNESCO heritage sites, wildlife parks and ancient lakes.
          </p>

          {/* Feature list */}
          <ul className="mt-6 space-y-2">
            {[
              '📍 Discover real destinations from the database',
              '🐘 Wildlife safaris & heritage site guides',
              '📅 Plan and save your own itinerary',
              '⭐ Leave reviews and bookmark favourites',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-slate-200">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── Right panel — form ───────────────────────────────── */}
      <div className="flex flex-1 flex-col justify-center px-6 py-12 lg:px-12 bg-slate-950">
        {/* Logo */}
        <div className="mb-8">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/20 text-lg">
              T
            </span>
            <span className="text-white font-semibold text-lg group-hover:text-emerald-300 transition">
              Tourism
            </span>
          </Link>
        </div>

        <div className="max-w-sm w-full">
          <h1 className="text-3xl font-bold text-white tracking-tight">Create account</h1>
          <p className="mt-2 text-slate-400 text-sm">
            Register and you'll be logged in automatically.
          </p>

          <form className="mt-8 space-y-5" onSubmit={onSubmit} noValidate>
            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Full name
              </label>
              <input
                type="text"
                autoComplete="name"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={fieldErrors.name ? 'true' : 'false'}
                className={[
                  'w-full rounded-xl border bg-slate-900 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition',
                  fieldErrors.name
                    ? 'border-rose-500/60 focus:border-rose-400'
                    : 'border-slate-700 focus:border-emerald-400/60',
                ].join(' ')}
              />
              {fieldErrors.name && (
                <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.name}</p>
              )}
            </div>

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
                    : 'border-slate-700 focus:border-emerald-400/60',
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
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={fieldErrors.password ? 'true' : 'false'}
                  className={[
                    'w-full rounded-xl border bg-slate-900 px-4 py-3 pr-11 text-sm text-white placeholder:text-slate-500 outline-none transition',
                    fieldErrors.password
                      ? 'border-rose-500/60 focus:border-rose-400'
                      : 'border-slate-700 focus:border-emerald-400/60',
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
              {/* Password strength bar */}
              {password && (
                <div className="mt-2 h-1 w-full rounded-full bg-slate-800">
                  <div
                    className={[
                      'h-1 rounded-full transition-all duration-300',
                      password.length < 6
                        ? 'w-1/4 bg-rose-500'
                        : password.length < 10
                        ? 'w-1/2 bg-amber-400'
                        : 'w-full bg-emerald-400',
                    ].join(' ')}
                  />
                </div>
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
              className="w-full rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 hover:brightness-110 disabled:opacity-60 transition"
            >
              {submitting ? 'Creating account…' : 'Create account →'}
            </button>

            <p className="text-center text-sm text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-emerald-300 hover:text-emerald-200 transition">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
