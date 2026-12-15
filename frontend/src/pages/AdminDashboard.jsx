import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../auth/AuthContext.jsx';

const TABS = ['dashboard', 'users', 'destinations', 'bookings', 'reviews'];

const STATUS_COLOR = {
  pending:   'text-amber-300 bg-amber-500/10 border-amber-500/30',
  confirmed: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30',
  completed: 'text-blue-300 bg-blue-500/10 border-blue-500/30',
  cancelled: 'text-rose-300 bg-rose-500/10 border-rose-500/30',
};

function StatCard({ icon, label, value, sub, color = 'amber' }) {
  const colors = { amber: 'from-amber-500/20 to-orange-500/10 border-amber-500/20', emerald: 'from-emerald-500/20 to-green-500/10 border-emerald-500/20', blue: 'from-blue-500/20 to-cyan-500/10 border-blue-500/20', rose: 'from-rose-500/20 to-pink-500/10 border-rose-500/20' };
  return (
    <div className={`rounded-2xl border bg-gradient-to-br ${colors[color]} p-5`}>
      <div className="text-3xl mb-2">{icon}</div>
      <div className="text-2xl font-extrabold text-white">{value ?? '—'}</div>
      <div className="text-sm font-semibold text-white/80 mt-0.5">{label}</div>
      {sub && <div className="text-xs text-slate-400 mt-1">{sub}</div>}
    </div>
  );
}

function Badge({ status }) {
  return <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STATUS_COLOR[status] || 'text-slate-300 border-slate-600 bg-slate-800'}`}>{status}</span>;
}

function Confirm({ msg, onYes, onNo }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 max-w-sm w-full mx-4 shadow-2xl">
        <p className="text-white font-semibold mb-4">{msg}</p>
        <div className="flex gap-3">
          <button onClick={onYes} className="flex-1 rounded-xl bg-rose-500 px-4 py-2 text-sm font-bold text-white hover:bg-rose-400 transition">Confirm</button>
          <button onClick={onNo} className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 transition">Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ── Dashboard Tab ────────────────────────────────────────────────────────────
function DashboardTab({ token }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/admin/stats', { token })
      .then(r => setStats(r.stats))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <div className="text-slate-400 animate-pulse">Loading stats…</div>;
  if (!stats) return <div className="text-rose-300">Failed to load stats</div>;
  const { users: u, destinations: d, bookings: b, reviews: r, revenue: rev } = stats;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon="👥" label="Total Users" value={u.total} sub={`+${u.new_this_week} this week`} color="blue" />
        <StatCard icon="🗺️" label="Destinations" value={d.total} sub={`${d.active} active · ${d.featured} featured`} color="amber" />
        <StatCard icon="📅" label="Bookings" value={b.total} sub={`${b.pending} pending · ${b.confirmed} confirmed`} color="emerald" />
        <StatCard icon="⭐" label="Reviews" value={r.total} sub={`Avg rating: ${r.avg_rating || 0}`} color="rose" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">Bookings Breakdown</div>
          {['pending','confirmed','completed','cancelled'].map(s => (
            <div key={s} className="flex items-center justify-between py-1.5 border-b border-white/5 last:border-0">
              <Badge status={s} />
              <span className="text-sm font-bold text-white">{b[s]}</span>
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">By Category</div>
          {['heritage','wildlife','nature'].map(c => (
            <div key={c} className="flex items-center justify-between py-1.5 border-b border-white/5 last:border-0">
              <span className="text-sm text-slate-300 capitalize">{c}</span>
              <span className="text-sm font-bold text-white">{d[c]}</span>
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">User Roles</div>
          {['admins','guides'].map(role => (
            <div key={role} className="flex items-center justify-between py-1.5 border-b border-white/5 last:border-0">
              <span className="text-sm text-slate-300 capitalize">{role}</span>
              <span className="text-sm font-bold text-white">{u[role]}</span>
            </div>
          ))}
          <div className="flex items-center justify-between py-1.5">
            <span className="text-sm text-slate-300">Travelers</span>
            <span className="text-sm font-bold text-white">{u.total - u.admins - u.guides}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Users Tab ────────────────────────────────────────────────────────────────
function UsersTab({ token }) {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(null);
  const [toast, setToast] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    apiFetch(`/api/admin/users?limit=20&search=${search}`, { token })
      .then(r => { setUsers(r.users); setTotal(r.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token, search]);

  useEffect(() => { load(); }, [load]);

  const changeRole = async (id, role) => {
    try {
      await apiFetch(`/api/admin/users/${id}/role`, { token, method: 'PATCH', body: JSON.stringify({ role }) });
      setToast('Role updated'); load();
    } catch (e) { setToast(e.message); }
    setTimeout(() => setToast(''), 3000);
  };

  const del = async (id) => {
    try {
      await apiFetch(`/api/admin/users/${id}`, { token, method: 'DELETE' });
      setToast('User deleted'); load();
    } catch (e) { setToast(e.message); }
    setConfirm(null);
    setTimeout(() => setToast(''), 3000);
  };

  return (
    <div>
      {toast && <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">{toast}</div>}
      <div className="mb-4 flex gap-3">
        <input className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-amber-400/50" placeholder="Search users…" value={search} onChange={e => setSearch(e.target.value)} />
        <span className="text-xs text-slate-500 self-center">{total} total</span>
      </div>
      {loading ? <div className="text-slate-400 animate-pulse">Loading…</div> : (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-slate-900 text-left">
              <tr>{['Name','Email','Role','Joined','Actions'].map(h => <th key={h} className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map(u => (
                <tr key={u.id} className="bg-slate-950/50 hover:bg-slate-900/80 transition">
                  <td className="px-4 py-3 font-medium text-white">{u.name}</td>
                  <td className="px-4 py-3 text-slate-400">{u.email}</td>
                  <td className="px-4 py-3">
                    <select value={u.role} onChange={e => changeRole(u.id, e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-white outline-none">
                      {['traveler','guide','admin'].map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => setConfirm({ msg:`Delete ${u.name}?`, onYes: () => del(u.id) })} className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-xs text-rose-300 hover:bg-rose-500/20 transition">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {confirm && <Confirm msg={confirm.msg} onYes={confirm.onYes} onNo={() => setConfirm(null)} />}
    </div>
  );
}

// ── Destinations Tab ─────────────────────────────────────────────────────────
function DestinationsTab({ token }) {
  const [dests, setDests] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(null);
  const [toast, setToast] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    apiFetch(`/api/admin/destinations?limit=20&search=${search}`, { token })
      .then(r => { setDests(r.destinations); setTotal(r.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token, search]);

  useEffect(() => { load(); }, [load]);

  const toggle = async (id, field, val) => {
    try {
      await apiFetch(`/api/admin/destinations/${id}`, { token, method: 'PATCH', body: JSON.stringify({ [field]: !val }) });
      setToast('Updated'); load();
    } catch (e) { setToast(e.message); }
    setTimeout(() => setToast(''), 2000);
  };

  const del = async (id) => {
    try {
      const r = await apiFetch(`/api/admin/destinations/${id}`, { token, method: 'DELETE' });
      setToast(r.message); load();
    } catch (e) { setToast(e.message); }
    setConfirm(null);
    setTimeout(() => setToast(''), 3000);
  };

  return (
    <div>
      {toast && <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">{toast}</div>}
      <div className="mb-4 flex gap-3">
        <input className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-amber-400/50" placeholder="Search destinations…" value={search} onChange={e => setSearch(e.target.value)} />
        <span className="text-xs text-slate-500 self-center">{total} total</span>
      </div>
      {loading ? <div className="text-slate-400 animate-pulse">Loading…</div> : (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-slate-900 text-left">
              <tr>{['Name','Category','Rating','Featured','Active','Actions'].map(h => <th key={h} className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {dests.map(d => (
                <tr key={d.id} className="bg-slate-950/50 hover:bg-slate-900/80 transition">
                  <td className="px-4 py-3 font-medium text-white max-w-[180px] truncate">{d.name}</td>
                  <td className="px-4 py-3 text-slate-400 capitalize">{d.category}</td>
                  <td className="px-4 py-3 text-amber-300">{d.average_rating > 0 ? `⭐ ${d.average_rating}` : '—'}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggle(d.id, 'is_featured', d.is_featured)} className={`rounded-full px-2 py-0.5 text-xs font-semibold border transition ${d.is_featured ? 'text-amber-300 border-amber-500/30 bg-amber-500/10' : 'text-slate-500 border-slate-700 bg-slate-900 hover:border-amber-500/30'}`}>
                      {d.is_featured ? '⭐ Yes' : 'No'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggle(d.id, 'is_active', d.is_active)} className={`rounded-full px-2 py-0.5 text-xs font-semibold border transition ${d.is_active ? 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10' : 'text-rose-300 border-rose-500/30 bg-rose-500/10'}`}>
                      {d.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => setConfirm({ msg: `Delete "${d.name}"?`, onYes: () => del(d.id) })} className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-xs text-rose-300 hover:bg-rose-500/20 transition">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {confirm && <Confirm msg={confirm.msg} onYes={confirm.onYes} onNo={() => setConfirm(null)} />}
    </div>
  );
}

// ── Bookings Tab ─────────────────────────────────────────────────────────────
function BookingsTab({ token }) {
  const [bookings, setBookings] = useState([]);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    apiFetch(`/api/admin/bookings?limit=20${filter ? `&status=${filter}` : ''}`, { token })
      .then(r => { setBookings(r.bookings); setTotal(r.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token, filter]);

  useEffect(() => { load(); }, [load]);

  const changeStatus = async (id, status) => {
    try {
      await apiFetch(`/api/admin/bookings/${id}/status`, { token, method: 'PATCH', body: JSON.stringify({ status }) });
      setToast('Status updated'); load();
    } catch (e) { setToast(e.message); }
    setTimeout(() => setToast(''), 2000);
  };

  return (
    <div>
      {toast && <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">{toast}</div>}
      <div className="mb-4 flex gap-2">
        {['','pending','confirmed','completed','cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition capitalize ${filter === s ? 'bg-amber-400 border-amber-400 text-slate-950' : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'}`}>
            {s || 'All'} ({s ? '' : total})
          </button>
        ))}
        <span className="ml-auto text-xs text-slate-500 self-center">{total} total</span>
      </div>
      {loading ? <div className="text-slate-400 animate-pulse">Loading…</div> : (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-slate-900 text-left">
              <tr>{['User','Destination','Guests','Travel Date','Status','Actions'].map(h => <th key={h} className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {bookings.map(b => (
                <tr key={b.id} className="bg-slate-950/50 hover:bg-slate-900/80 transition">
                  <td className="px-4 py-3"><div className="font-medium text-white">{b.user_name}</div><div className="text-xs text-slate-500">{b.user_email}</div></td>
                  <td className="px-4 py-3 text-slate-300 max-w-[140px] truncate">{b.destination_name}</td>
                  <td className="px-4 py-3 text-slate-400">{b.guests}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{b.travel_date ? new Date(b.travel_date).toLocaleDateString() : '—'}</td>
                  <td className="px-4 py-3"><Badge status={b.status} /></td>
                  <td className="px-4 py-3">
                    <select value={b.status} onChange={e => changeStatus(b.id, e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-white outline-none">
                      {['pending','confirmed','completed','cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {!bookings.length && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No bookings found</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Reviews Tab ──────────────────────────────────────────────────────────────
function ReviewsTab({ token }) {
  const [reviews, setReviews] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(null);
  const [toast, setToast] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    apiFetch('/api/admin/reviews?limit=30', { token })
      .then(r => { setReviews(r.reviews); setTotal(r.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const del = async (id) => {
    try {
      await apiFetch(`/api/admin/reviews/${id}`, { token, method: 'DELETE' });
      setToast('Review deleted'); load();
    } catch (e) { setToast(e.message); }
    setConfirm(null);
    setTimeout(() => setToast(''), 2000);
  };

  return (
    <div>
      {toast && <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">{toast}</div>}
      <div className="mb-4 text-xs text-slate-500">{total} total reviews</div>
      {loading ? <div className="text-slate-400 animate-pulse">Loading…</div> : (
        <div className="space-y-3">
          {reviews.map(r => (
            <div key={r.id} className="rounded-2xl border border-white/10 bg-slate-900 p-4 flex gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-bold text-white">{r.user_name}</span>
                  <span className="text-xs text-slate-500">→</span>
                  <span className="text-sm text-slate-400 truncate">{r.destination_name}</span>
                  <span className="ml-auto text-amber-400 text-xs font-bold">{'⭐'.repeat(Math.min(r.rating, 5))}</span>
                </div>
                <p className="text-sm text-slate-300 line-clamp-2">{r.comment || <em className="text-slate-600">No comment</em>}</p>
                <p className="text-xs text-slate-600 mt-1">{new Date(r.created_at).toLocaleDateString()}</p>
              </div>
              <button onClick={() => setConfirm({ msg: 'Delete this review?', onYes: () => del(r.id) })} className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs text-rose-300 hover:bg-rose-500/20 transition self-start shrink-0">Delete</button>
            </div>
          ))}
          {!reviews.length && <div className="text-center text-slate-500 py-8">No reviews yet</div>}
        </div>
      )}
      {confirm && <Confirm msg={confirm.msg} onYes={confirm.onYes} onNo={() => setConfirm(null)} />}
    </div>
  );
}

// ── Main Admin Dashboard ─────────────────────────────────────────────────────
export default function AdminDashboard() {
  const { token, user } = useAuth();
  const [tab, setTab] = useState('dashboard');

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-bold text-rose-300 mb-2">
            🛡️ Admin Panel
          </div>
          <h1 className="text-2xl font-extrabold text-white">Dashboard</h1>
          <p className="text-sm text-slate-400">Logged in as <span className="text-amber-300 font-medium">{user?.name}</span></p>
        </div>
      </div>

      {/* Tab nav */}
      <div className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-white/5 p-1 mb-6 w-fit">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={['rounded-lg px-4 py-2 text-sm font-semibold capitalize transition', tab === t ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'].join(' ')}
          >
            {t === 'dashboard' ? '📊 ' : t === 'users' ? '👥 ' : t === 'destinations' ? '🗺️ ' : t === 'bookings' ? '📅 ' : '⭐ '}
            {t}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div>
        {tab === 'dashboard'    && <DashboardTab token={token} />}
        {tab === 'users'        && <UsersTab token={token} />}
        {tab === 'destinations' && <DestinationsTab token={token} />}
        {tab === 'bookings'     && <BookingsTab token={token} />}
        {tab === 'reviews'      && <ReviewsTab token={token} />}
      </div>
    </div>
  );
}
