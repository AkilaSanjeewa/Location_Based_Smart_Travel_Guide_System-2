import { useEffect, useMemo, useState } from 'react';
import { apiFetch, ApiError } from '../lib/api.js';

const CATEGORIES = ['All', 'heritage', 'wildlife', 'nature', 'cultural'];

const CAT_META = {
  heritage: { icon: '🏛️', color: 'text-amber-300 border-amber-500/30 bg-amber-500/10' },
  wildlife:  { icon: '🐘', color: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10' },
  nature:    { icon: '🌿', color: 'text-green-300 border-green-500/30 bg-green-500/10' },
  cultural:  { icon: '🎎', color: 'text-purple-300 border-purple-500/30 bg-purple-500/10' },
  city:      { icon: '🌆', color: 'text-blue-300 border-blue-500/30 bg-blue-500/10' },
  beach:     { icon: '🏖️', color: 'text-cyan-300 border-cyan-500/30 bg-cyan-500/10' },
  mountain:  { icon: '🏔️', color: 'text-slate-300 border-slate-500/30 bg-slate-500/10' },
  adventure: { icon: '🪂', color: 'text-rose-300 border-rose-500/30 bg-rose-500/10' },
};

function Stars({ rating }) {
  const r = parseFloat(rating) || 0;
  return (
    <span className="flex items-center gap-0.5">
      {[1,2,3,4,5].map((s) => (
        <svg key={s} className={`h-3 w-3 ${s <= Math.round(r) ? 'text-amber-400' : 'text-slate-700'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      ))}
      {r > 0 && <span className="ml-1 text-[11px] text-slate-400">{r.toFixed(1)}</span>}
    </span>
  );
}

export default function Destinations() {
  const [items, setItems]     = useState([]);
  const [total, setTotal]     = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [search, setSearch]   = useState('');
  const [cat, setCat]         = useState('All');

  const qs = useMemo(() => {
    const p = new URLSearchParams({ limit: '20' });
    if (search.trim()) p.set('search', search.trim());
    if (cat !== 'All') p.set('category', cat);
    return p.toString();
  }, [search, cat]);

  useEffect(() => {
    let alive = true;
    setLoading(true); setError('');
    apiFetch(`/api/destinations?${qs}`)
      .then((res) => { if (!alive) return; setItems(res.destinations || []); setTotal(res.pagination?.total || 0); })
      .catch((err) => { if (!alive) return; setError(err instanceof ApiError ? err.message : 'Failed to load.'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [qs]);

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">🗺️ Explore Destinations</h1>
        <p className="mt-1 text-sm text-slate-400">UNESCO heritage, wildlife &amp; natural wonders of Sri Lanka</p>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
        </svg>
        <input
          className="w-full rounded-2xl border border-slate-700 bg-slate-900 py-3 pl-11 pr-10 text-sm text-white placeholder:text-slate-500 outline-none focus:border-amber-400/50 transition"
          placeholder="Search name, region…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setCat('All'); }}
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white text-sm">✕</button>
        )}
      </div>

      {/* Category chips */}
      <div className="mb-6 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => {
          const m = CAT_META[c];
          return (
            <button
              key={c}
              onClick={() => { setCat(c); setSearch(''); }}
              className={[
                'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                cat === c
                  ? 'bg-amber-400 border-amber-400 text-slate-950'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white hover:border-slate-500',
              ].join(' ')}
            >
              {c === 'All' ? '🌍 All' : `${m?.icon || ''} ${c}`}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mb-4 rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-200">⚠️ {error}</div>
      )}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({length:6}).map((_,i) => (
            <div key={i} className="animate-pulse rounded-3xl bg-slate-900 overflow-hidden border border-white/5">
              <div className="h-52 bg-slate-800"/>
              <div className="p-4 space-y-3">
                <div className="h-4 bg-slate-800 rounded-full w-3/4"/>
                <div className="h-3 bg-slate-800 rounded-full w-1/2"/>
                <div className="h-3 bg-slate-800 rounded-full w-full"/>
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-white/5 p-12 text-center">
          <div className="text-5xl mb-3">🔍</div>
          <p className="text-slate-400 text-sm">No destinations match your search.</p>
          <button onClick={() => { setSearch(''); setCat('All'); }} className="mt-4 rounded-xl bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/20 transition">
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <p className="mb-4 text-xs text-slate-500">{items.length} of {total} destinations</p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((d) => {
              const meta = CAT_META[d.category] || {};
              let highlights = [];
              try { highlights = JSON.parse(d.highlights || '[]'); } catch {}

              return (
                <div key={d.id} className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-900 shadow-xl shadow-black/30 hover:border-amber-500/20 hover:shadow-amber-500/5 transition duration-300">
                  {/* Image */}
                  <div className="relative h-52 overflow-hidden bg-slate-800 shrink-0">
                    <img
                      src={d.image_url}
                      alt={d.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      onError={(e) => { e.target.src = '/assets/main.webp'; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent"/>
                    {d.is_featured && (
                      <span className="absolute top-3 left-3 rounded-full border border-amber-500/30 bg-amber-500/20 backdrop-blur-sm px-2.5 py-1 text-[11px] font-bold text-amber-300">
                        ⭐ Featured
                      </span>
                    )}
                    {d.category && (
                      <span className={`absolute top-3 right-3 rounded-full border backdrop-blur-sm px-2.5 py-1 text-[11px] font-semibold ${meta.color || 'text-slate-300 border-white/20 bg-white/10'}`}>
                        {meta.icon} {d.category}
                      </span>
                    )}
                  </div>

                  {/* Body */}
                  <div className="flex flex-col flex-1 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="truncate font-bold text-white text-base">{d.name}</h2>
                        <p className="text-xs text-slate-500 mt-0.5">📍 {d.country}{d.region ? ` · ${d.region}` : ''}</p>
                      </div>
                      <Stars rating={d.average_rating}/>
                    </div>

                    <p className="mt-3 text-sm text-slate-300 line-clamp-3 leading-relaxed">{d.short_description}</p>

                    {highlights.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {highlights.slice(0,3).map((h) => (
                          <span key={h} className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-400">{h}</span>
                        ))}
                      </div>
                    )}

                    <div className="mt-auto pt-4 flex items-center justify-between border-t border-white/5">
                      <div>
                        <p className="text-xs font-semibold text-white">
                          {d.entry_fee && Number(d.entry_fee) > 0 ? `${d.currency} ${Number(d.entry_fee)} entry` : '🎟️ Free entry'}
                        </p>
                        {d.best_season && <p className="text-[11px] text-slate-500 mt-0.5">🗓 {d.best_season}</p>}
                      </div>
                      {Number(d.total_reviews) > 0 && (
                        <span className="text-xs text-slate-500">{d.total_reviews} review{d.total_reviews !== 1 ? 's' : ''}</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
