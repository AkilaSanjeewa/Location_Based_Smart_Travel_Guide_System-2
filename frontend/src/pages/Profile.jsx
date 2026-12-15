import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

const ROLE_META = {
  admin:    { label: 'Admin',    color: 'text-rose-300 border-rose-500/30 bg-rose-500/10' },
  guide:    { label: 'Guide',    color: 'text-purple-300 border-purple-500/30 bg-purple-500/10' },
  traveler: { label: 'Traveler', color: 'text-amber-300 border-amber-500/30 bg-amber-500/10' },
};

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const role = ROLE_META[user?.role] || ROLE_META.traveler;
  const initials = (user?.name || user?.email || 'U').slice(0, 2).toUpperCase();
  const joined = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : null;

  return (
    <div className="mx-auto max-w-2xl">
      {/* Header card */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/30">
        {/* Ambient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-orange-500/5 pointer-events-none"/>

        <div className="relative p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            {/* Avatar */}
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-slate-950 font-extrabold text-2xl shadow-lg shadow-amber-500/20 shrink-0">
              {initials}
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-white truncate">{user?.name || 'Traveller'}</h1>
              <p className="text-sm text-slate-400 mt-0.5 truncate">{user?.email}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${role.color}`}>
                  {role.label}
                </span>
                {joined && (
                  <span className="text-xs text-slate-500">Member since {joined}</span>
                )}
              </div>
            </div>

            <button
              onClick={() => { logout(); navigate('/'); }}
              className="shrink-0 self-start sm:self-auto rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
            >
              Logout
            </button>
          </div>

          {/* Info grid */}
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              { label: 'Full Name', value: user?.name },
              { label: 'Email Address', value: user?.email },
              { label: 'Account Role', value: user?.role },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                <p className="text-xs font-semibold text-slate-500">{item.label}</p>
                <p className="mt-1 text-sm font-semibold text-white truncate">{item.value || '—'}</p>
              </div>
            ))}
          </div>

          {/* Tip */}
          <div className="mt-6 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-slate-300">
            <span className="font-semibold text-amber-300">🗺️ Start exploring!</span>{' '}
            Browse destinations, save your favourites and plan your Polonnaruwa adventure.
          </div>
        </div>
      </div>
    </div>
  );
}
