import { Link } from 'react-router-dom';

const NAV = [
  { title: 'Explore', links: [{ label: 'Home', to: '/' }, { label: 'Destinations', to: '/destinations' }, { label: 'Journey Planner', to: '/journey' }] },
  { title: 'Account', links: [{ label: 'Login', to: '/login' }, { label: 'Register', to: '/register' }, { label: 'Profile', to: '/profile' }] },
  { title: 'Destinations', links: [{ label: 'Heritage Sites', to: '/destinations?category=heritage' }, { label: 'Wildlife Parks', to: '/destinations?category=wildlife' }, { label: 'Nature & Lakes', to: '/destinations?category=nature' }, { label: 'Cultural Tours', to: '/destinations?category=cultural' }] },
];

const SOCIAL = [
  { icon: '𝕏', label: 'Twitter', href: '#' },
  { icon: 'in', label: 'LinkedIn', href: '#' },
  { icon: '▶', label: 'YouTube', href: '#' },
  { icon: 'f', label: 'Facebook', href: '#' },
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-12">
        {/* Top section */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 font-extrabold text-lg shadow-lg shadow-amber-500/20">T</span>
              <span className="text-white font-bold text-lg">Tourism</span>
            </Link>
            <p className="mt-3 text-sm text-slate-400 leading-relaxed">
              Discover Sri Lanka's ancient kingdom — UNESCO heritage, wild elephants and serene lakes around Polonnaruwa.
            </p>
            {/* Social */}
            <div className="mt-5 flex gap-2">
              {SOCIAL.map(s => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-400 hover:border-amber-500/30 hover:bg-amber-500/10 hover:text-amber-300 transition text-sm font-bold"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Nav columns */}
          {NAV.map(col => (
            <div key={col.title}>
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">{col.title}</h3>
              <ul className="space-y-2.5">
                {col.links.map(l => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm text-slate-400 hover:text-amber-300 transition">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Stats strip */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-2xl border border-white/10 bg-white/5 p-5">
          {[
            { icon: '🏛️', value: '22', label: 'Destinations' },
            { icon: '🐘', value: '200+', label: 'Wild Elephants' },
            { icon: '🌍', value: '1', label: 'UNESCO Site' },
            { icon: '🗺️', value: '48km', label: 'Day Route' },
          ].map(s => (
            <div key={s.label} className="text-center">
              <div className="text-2xl">{s.icon}</div>
              <div className="text-xl font-extrabold text-white mt-1">{s.value}</div>
              <div className="text-xs text-slate-500">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10 pt-6">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Tourism Polonnaruwa. Built with ❤️ for Sri Lanka.
          </p>
          <div className="flex gap-4 text-xs text-slate-600">
            <a href="#" className="hover:text-slate-400 transition">Privacy Policy</a>
            <a href="#" className="hover:text-slate-400 transition">Terms of Service</a>
            <a href="#" className="hover:text-slate-400 transition">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
