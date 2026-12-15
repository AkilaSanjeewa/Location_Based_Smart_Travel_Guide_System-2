import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

const QUICK_STATS = [
  { icon: '🏛️', label: '8 Destinations', sub: 'Heritage, wildlife & nature' },
  { icon: '🐘', label: 'Wild Elephants', sub: 'Minneriya gatherings' },
  { icon: '🌍', label: 'UNESCO Site', sub: 'Polonnaruwa Ancient City' },
];

const HIGHLIGHTS = [
  { img: '/assets/gal-vihara-1024x683.jpg',                    label: 'Gal Vihara',        tag: 'heritage' },
  { img: '/assets/A-tusker-playing-with-a-baby-elephant-on-a-grass-lawn-1.jpg', label: 'Minneriya', tag: 'wildlife' },
  { img: '/assets/Parakrama-Samudraya-Polonnaruwa-sunset-2.jpg', label: 'Parakrama Lake',   tag: 'nature'   },
  { img: '/assets/ThePolonnaruwaVatadage-857341721661428.jpg',   label: 'Vatadage',          tag: 'heritage' },
];

const CAT_COLOR = {
  heritage: 'text-amber-300 bg-amber-500/10 border-amber-500/30',
  wildlife:  'text-emerald-300 bg-emerald-500/10 border-emerald-500/30',
  nature:    'text-green-300 bg-green-500/10 border-green-500/30',
};

export default function Home() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="space-y-12">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-black/40">
        <img
          src="/assets/main.webp"
          alt="Polonnaruwa"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-slate-950/20"/>

        <div className="relative z-10 px-8 py-16 sm:px-12 sm:py-20 lg:py-24 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300 mb-5">
            <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse"/>
            Polonnaruwa, Sri Lanka
          </div>

          <h1 className="text-4xl font-extrabold text-white leading-tight sm:text-5xl lg:text-6xl">
            Discover the<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-400">
              Ancient Kingdom
            </span>
          </h1>
          <p className="mt-4 text-slate-300 text-base sm:text-lg max-w-lg">
            Explore UNESCO heritage sites, witness wild elephant gatherings, and experience serene ancient reservoirs in North Central Sri Lanka.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/destinations"
              className="rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-110 transition"
            >
              Explore Destinations →
            </Link>
            {isAuthenticated ? (
              <Link
                to="/profile"
                className="rounded-2xl border border-white/10 bg-white/10 backdrop-blur px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                My Profile · {user?.name}
              </Link>
            ) : (
              <Link
                to="/register"
                className="rounded-2xl border border-white/10 bg-white/10 backdrop-blur px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                Join Free
              </Link>
            )}
          </div>

          {/* Quick stats */}
          <div className="mt-10 flex flex-wrap gap-4">
            {QUICK_STATS.map((s) => (
              <div key={s.label} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 backdrop-blur px-4 py-3">
                <span className="text-2xl">{s.icon}</span>
                <div>
                  <p className="text-sm font-bold text-white">{s.label}</p>
                  <p className="text-xs text-slate-400">{s.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Highlights gallery ────────────────────────────────── */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-white">Top Highlights</h2>
            <p className="text-sm text-slate-400">Must-see places in Polonnaruwa</p>
          </div>
          <Link to="/destinations" className="text-sm font-semibold text-amber-300 hover:text-amber-200 transition">
            View all →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((h) => (
            <Link key={h.label} to="/destinations" className="group relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900 aspect-[4/3] block">
              <img
                src={h.img}
                alt={h.label}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                onError={(e) => { e.target.src = '/assets/main.webp'; }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent"/>
              <div className="absolute bottom-3 left-3">
                <span className={`rounded-full border text-[11px] font-semibold px-2 py-0.5 mr-1.5 ${CAT_COLOR[h.tag] || 'text-slate-300 border-white/20 bg-white/10'}`}>
                  {h.tag}
                </span>
                <p className="text-sm font-bold text-white mt-1">{h.label}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Journey Planner CTA ──────────────────────────────── */}
      <section className="rounded-3xl border border-amber-500/20 bg-gradient-to-br from-slate-900 to-slate-950 overflow-hidden">
        <div className="flex flex-col lg:flex-row">
          <div className="relative h-48 lg:h-auto lg:w-2/5 overflow-hidden shrink-0">
            <img src="/assets/Sri-Lanka-Minneriya-National-Park-Entrance.webp" alt="Safari" className="h-full w-full object-cover" onError={e=>{e.target.src='/assets/main.webp'}} />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent lg:to-slate-900/80" />
          </div>
          <div className="flex-1 p-8 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300 mb-4 w-fit">
              ✨ New — 1-Day Journey Planner
            </div>
            <h2 className="text-2xl font-extrabold text-white">Plan Your Perfect Polonnaruwa Day</h2>
            <p className="mt-2 text-slate-400 text-sm max-w-md">
              Our expert-curated 8-stop journey takes you from sunrise at the ancient lake, through UNESCO ruins and colossal Buddhas, to wild elephants gathering at Minneriya.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/journey" className="rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-110 transition">
                🗺️ View Journey Plan
              </Link>
              <Link to="/destinations" className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition">
                Browse 22 Destinations
              </Link>
            </div>
          </div>
        </div>
      </section>

      {!isAuthenticated && (
        <section className="rounded-3xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-orange-500/5 p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold text-white">Plan your trip today</h3>
            <p className="mt-1 text-sm text-slate-400">Register for free to save bookmarks, write reviews and plan your itinerary.</p>
          </div>
          <div className="flex gap-3 shrink-0">
            <Link to="/register" className="rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg hover:brightness-110 transition">
              Get Started
            </Link>
            <Link to="/login" className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition">
              Login
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
