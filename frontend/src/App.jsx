import { Link, NavLink, Route, Routes, useNavigate, useLocation } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Profile from './pages/Profile.jsx'
import Home from './pages/Home.jsx'
import Destinations from './pages/Destinations.jsx'
import JourneyPlanner from './pages/JourneyPlanner.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import Footer from './components/Footer.jsx'
import ProtectedRoute from './auth/ProtectedRoute.jsx'
import AdminRoute from './auth/AdminRoute.jsx'
import { useAuth } from './auth/AuthContext.jsx'

// Pages that hide the shared header/nav
const FULLSCREEN_ROUTES = ['/login', '/register']

function App() {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, user, logout, status } = useAuth()

  const isFullscreen = FULLSCREEN_ROUTES.includes(location.pathname)

  // For fullscreen pages, still use ONE Routes tree but render without header
  if (isFullscreen) {
    return (
      <Routes>
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* ── Ambient background blobs ─────────────────────────── */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-[-120px] h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="absolute right-[-120px] top-[220px] h-[360px] w-[520px] rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute left-[-80px] bottom-[100px] h-[300px] w-[400px] rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      {/* ── Header ───────────────────────────────────────────── */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          {/* Logo */}
          <Link to="/" className="group flex items-center gap-2 font-semibold tracking-tight shrink-0">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-lg shadow-amber-500/20 font-bold">
              T
            </span>
            <span className="text-base text-slate-100 group-hover:text-amber-300 transition">
              Tourism
            </span>
          </Link>

          {/* Nav links */}
          <nav className="flex flex-1 items-center gap-1 overflow-x-auto rounded-xl border border-white/10 bg-white/5 p-1">
            {[
              { to: '/', label: 'Home', end: true, cls: 'text-slate-300 hover:bg-white/10 hover:text-white', active: 'bg-white/10 text-white' },
              { to: '/destinations', label: 'Destinations', cls: 'text-slate-300 hover:bg-white/10 hover:text-white', active: 'bg-white/10 text-white' },
              { to: '/journey', label: '🗺️ Journey', cls: 'text-amber-300 hover:bg-amber-500/10', active: 'bg-amber-400 text-slate-950' },
            ].map(({ to, label, end, cls, active }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? active : cls}`
                }
              >
                {label}
              </NavLink>
            ))}

            {/* Admin link — only visible to admins */}
            {isAuthenticated && user?.role === 'admin' && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-rose-500 text-white' : 'text-rose-400 hover:bg-rose-500/10'}`
                }
              >
                🛡️ Admin
              </NavLink>
            )}

            {/* Profile link — authenticated users */}
            {isAuthenticated && (
              <NavLink
                to="/profile"
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`
                }
              >
                Profile
              </NavLink>
            )}

            {isAuthenticated && (
              <NavLink
                to="/profile"
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`
                }
              >
                Contact
              </NavLink>
            )}
          </nav>

          {/* Right — auth buttons */}
          <div className="ml-auto flex items-center gap-2 shrink-0">
            {status === 'checking' ? (
              <span className="text-xs text-slate-400 animate-pulse">Loading…</span>
            ) : isAuthenticated ? (
              <>
                <span className="hidden max-w-[160px] truncate text-xs text-slate-400 sm:inline">
                  👋 {user?.name || user?.email}
                </span>
                <button
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white transition"
                  onClick={() => { logout(); navigate('/') }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 px-3 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/10 hover:brightness-110 transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── Main content ─────────────────────────────────────── */}
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/"            element={<Home />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/journey"     element={<JourneyPlanner />} />

          {/* Auth pages (also accessible directly — fullscreen guard above) */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected: any logged-in user */}
          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Protected: admin only */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>

          {/* 404 */}
          <Route
            path="*"
            element={
              <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
                <div className="text-5xl mb-4">🗺️</div>
                <h1 className="text-2xl font-semibold tracking-tight text-white">Page Not Found</h1>
                <p className="mt-2 text-slate-400">
                  The page you're looking for doesn't exist.{' '}
                  <Link className="text-amber-300 hover:text-amber-200 font-medium" to="/">
                    Go home
                  </Link>
                </p>
              </div>
            }
          />
        </Routes>
      </main>

      <Footer />
    </div>
  )
}

export default App
