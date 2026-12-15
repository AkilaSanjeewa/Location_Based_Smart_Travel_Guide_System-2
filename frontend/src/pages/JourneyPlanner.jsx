import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { apiFetch } from '../lib/api.js';

// ── Category colours ────────────────────────────────────────────────────────
const CAT_STYLE = {
  heritage: { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-300', dot: '#f59e0b', line: 'border-amber-500/40' },
  nature:   { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-300', dot: '#10b981', line: 'border-emerald-500/40' },
  wildlife: { bg: 'bg-green-500/10', border: 'border-green-500/30', text: 'text-green-300', dot: '#22c55e', line: 'border-green-500/40' },
  cultural: { bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-300', dot: '#a855f7', line: 'border-purple-500/40' },
};

// ── Custom numbered Leaflet DivIcon ─────────────────────────────────────────
const makeIcon = (index, color = '#f59e0b') =>
  L.divIcon({
    className: '',
    html: `<div style="
      width:36px; height:36px; border-radius:50%;
      background:${color}; border:3px solid white;
      display:flex; align-items:center; justify-content:center;
      font-weight:800; font-size:14px; color:#0f172a;
      box-shadow:0 4px 12px rgba(0,0,0,0.4);
    ">${index}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -20],
  });

// ── Auto-fit map to all markers ─────────────────────────────────────────────
function FitBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 0) {
      map.fitBounds(positions, { padding: [40, 40] });
    }
  }, [map, positions]);
  return null;
}

// ── Map Tab ─────────────────────────────────────────────────────────────────
function MapView({ stops }) {
  const positions = stops.map(s => [s.coordinates.lat, s.coordinates.lng]);
  const DOT_COLORS = {
    heritage: '#f59e0b', nature: '#10b981', wildlife: '#22c55e', cultural: '#a855f7',
  };

  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex flex-wrap gap-2">
        {Object.entries({ heritage: 'Heritage', wildlife: 'Wildlife', nature: 'Nature', cultural: 'Cultural' }).map(([k, label]) => (
          <div key={k} className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${CAT_STYLE[k]?.border} ${CAT_STYLE[k]?.bg} ${CAT_STYLE[k]?.text}`}>
            <span className="h-2 w-2 rounded-full" style={{ background: DOT_COLORS[k] }} />
            {label}
          </div>
        ))}
        <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-400">
          <span className="text-slate-500">──</span> Route Path
        </div>
      </div>

      {/* Map container */}
      <div className="overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-black/40" style={{ height: '520px' }}>
        <MapContainer
          center={[7.95, 80.98]}
          zoom={11}
          style={{ height: '100%', width: '100%' }}
          zoomControl={true}
        >
          {/* Google Maps tile layer — works instantly without API key */}
          <TileLayer
            attribution='&copy; Google Maps'
            url="https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}"
            subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
          />

          {/* Route polyline */}
          <Polyline
            positions={positions}
            pathOptions={{ color: '#f59e0b', weight: 3, opacity: 0.8, dashArray: '8 5' }}
          />

          {/* Stop markers */}
          {stops.map((stop, i) => (
            <Marker
              key={stop.id}
              position={[stop.coordinates.lat, stop.coordinates.lng]}
              icon={makeIcon(i + 1, DOT_COLORS[stop.category] || '#f59e0b')}
            >
              <Popup maxWidth={280}>
                <div style={{ fontFamily: 'system-ui, sans-serif', padding: '4px 2px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <span style={{ fontSize: 20 }}>{stop.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>{stop.name}</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>{stop.time} · {stop.duration}</div>
                    </div>
                  </div>
                  <p style={{ fontSize: 12, color: '#374151', lineHeight: 1.5, marginBottom: 8 }}>
                    {stop.description.slice(0, 120)}…
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {stop.highlights.slice(0, 3).map(h => (
                      <span key={h} style={{ background: '#f1f5f9', borderRadius: 99, padding: '2px 8px', fontSize: 11, color: '#475569' }}>
                        {h}
                      </span>
                    ))}
                  </div>
                  <div style={{ marginTop: 8, fontSize: 11, color: '#64748b', borderTop: '1px solid #e2e8f0', paddingTop: 6 }}>
                    🎟 {stop.entryFee}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          <FitBounds positions={positions} />
        </MapContainer>
      </div>

      {/* Stop index below map */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {stops.map((stop, i) => {
          const s = CAT_STYLE[stop.category] || CAT_STYLE.heritage;
          return (
            <div key={stop.id} className={`flex items-center gap-3 rounded-xl border ${s.border} ${s.bg} px-3 py-2`}>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-bold text-xs text-slate-950"
                style={{ background: DOT_COLORS[stop.category] || '#f59e0b' }}>
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">{stop.name}</p>
                <p className={`text-[11px] ${s.text}`}>{stop.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Travel segment ──────────────────────────────────────────────────────────
function TravelSegment({ seg }) {
  if (!seg) return null;
  return (
    <div className="flex items-center gap-3 py-2 pl-8">
      <div className="flex flex-col items-center gap-0.5">
        <div className="w-px h-3 bg-slate-700" />
        <span className="text-base">{seg.mode.split(' ').at(-1)}</span>
        <div className="w-px h-3 bg-slate-700" />
      </div>
      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900/60 px-4 py-2 text-xs text-slate-400">
        <span>📏 {seg.distance}</span>
        <span className="text-slate-600">·</span>
        <span>⏱ {seg.time}</span>
        <span className="text-slate-600">·</span>
        <span>{seg.mode}</span>
      </div>
    </div>
  );
}

// ── Stop card ───────────────────────────────────────────────────────────────
function StopCard({ stop, index }) {
  const [open, setOpen] = useState(false);
  const s = CAT_STYLE[stop.category] || CAT_STYLE.heritage;

  return (
    <div className="flex gap-4">
      {/* Spine dot */}
      <div className="flex flex-col items-center shrink-0 pt-1">
        <div className={`h-10 w-10 rounded-full border-2 ${s.border} ${s.bg} flex items-center justify-center text-xl shadow-lg`}>
          {stop.icon}
        </div>
        {stop.travelToNext && (
          <div className="w-px flex-1 min-h-8 border-l-2 border-dashed border-slate-700 mt-2" />
        )}
      </div>

      {/* Card */}
      <div className={`mb-0 flex-1 overflow-hidden rounded-2xl border ${s.border} ${s.bg} shadow-xl shadow-black/20 transition hover:shadow-2xl`}>
        <button className="w-full text-left" onClick={() => setOpen(v => !v)}>
          <div className="flex">
            <div className="relative h-32 w-32 sm:h-36 sm:w-48 shrink-0 overflow-hidden bg-slate-800">
              <img
                src={stop.image}
                alt={stop.name}
                loading="lazy"
                className="h-full w-full object-cover"
                onError={e => { e.target.src = '/assets/main.webp'; }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-slate-950/30" />
              <span className={`absolute top-2 left-2 rounded-full border ${s.border} ${s.bg} px-2 py-0.5 text-[10px] font-bold ${s.text}`}>
                Stop {index + 1}
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-center p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                <span className={`font-bold ${s.text}`}>{stop.time}</span>
                <span>·</span>
                <span>{stop.duration}</span>
              </div>
              <h3 className="text-base font-bold text-white leading-snug">{stop.name}</h3>
              <p className="mt-1.5 text-sm text-slate-400 line-clamp-2">{stop.description}</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs text-slate-500">🎟 {stop.entryFee}</span>
                <span className={`ml-auto text-xs font-medium ${s.text}`}>
                  {open ? 'Less ↑' : 'Details ↓'}
                </span>
              </div>
            </div>
          </div>
        </button>

        {open && (
          <div className="border-t border-white/10 p-4">
            <p className="text-sm text-slate-300 mb-3">{stop.description}</p>
            <div className="flex flex-wrap gap-2">
              {stop.highlights.map(h => (
                <span key={h} className={`rounded-full border ${s.border} ${s.bg} px-3 py-1 text-xs font-medium ${s.text}`}>
                  ✦ {h}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Page ───────────────────────────────────────────────────────────────
export default function JourneyPlanner() {
  const [plan, setPlan]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');
  const [tab, setTab]       = useState('timeline');

  useEffect(() => {
    apiFetch('/api/day-plan')
      .then(res => setPlan(res.plan))
      .catch(() => setError('Failed to load journey plan.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-4 animate-pulse max-w-3xl mx-auto">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex gap-4">
          <div className="h-10 w-10 rounded-full bg-slate-800 shrink-0" />
          <div className="flex-1 rounded-2xl bg-slate-900 h-36" />
        </div>
      ))}
    </div>
  );

  if (error) return (
    <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-6 text-center text-rose-200">⚠️ {error}</div>
  );

  if (!plan) return null;

  return (
    <div>
      {/* ── Hero ──────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 mb-8">
        <img
          src="/assets/Parakrama-Samudraya-Polonnaruwa-sunset-2.jpg"
          alt="Polonnaruwa"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
        <div className="relative z-10 px-8 py-10 sm:py-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300 mb-4">
            <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
            Curated 1-Day Journey
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">{plan.title}</h1>
          <p className="mt-2 text-slate-300 text-sm max-w-xl">{plan.subtitle}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            {[
              { label: `${plan.totalStops} Stops`, icon: '📍' },
              { label: plan.totalDistance, icon: '🗺️' },
              { label: plan.totalDuration, icon: '⏱️' },
              { label: plan.difficulty, icon: '💪' },
              { label: plan.bestMonths, icon: '☀️' },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 backdrop-blur px-3 py-2 text-xs text-white font-medium">
                <span>{s.icon}</span> {s.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tabs ──────────────────────────────────────────── */}
      <div className="flex gap-2 mb-6 rounded-xl border border-white/10 bg-white/5 p-1 w-fit flex-wrap">
        {[
          { id: 'timeline', label: '📋 Timeline' },
          { id: 'map',      label: '🗺️ Map View' },
          { id: 'tips',     label: '💡 Tips' },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={[
              'rounded-lg px-4 py-2 text-sm font-semibold transition',
              tab === t.id ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white',
            ].join(' ')}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Tab: Timeline ─────────────────────────────────── */}
      {tab === 'timeline' && (
        <div className="max-w-3xl">
          <div className="flex items-center gap-3 mb-6 px-2">
            <p className="text-sm text-slate-400">
              Departs <span className="font-bold text-white">{plan.startTime}</span>
              {' '}· Returns <span className="font-bold text-white">{plan.endTime}</span>
            </p>
          </div>

          <div className="space-y-0">
            {plan.stops.map((stop, i) => (
              <div key={stop.id}>
                <StopCard stop={stop} index={i} />
                {stop.travelToNext && <TravelSegment seg={stop.travelToNext} />}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-4 mt-4 pl-2">
            <div className="h-10 w-10 rounded-full border-2 border-slate-600 bg-slate-800 flex items-center justify-center text-lg">🏁</div>
            <p className="text-sm text-slate-400 font-medium">Journey complete — {plan.endTime}</p>
          </div>
        </div>
      )}

      {/* ── Tab: Map ──────────────────────────────────────── */}
      {tab === 'map' && (
        <div>
          <div className="mb-4">
            <h2 className="text-xl font-bold text-white">🗺️ Route Map</h2>
            <p className="text-sm text-slate-400 mt-1">
              Interactive OpenStreetMap — click any marker to see stop details
            </p>
          </div>
          <MapView stops={plan.stops} />
        </div>
      )}

      {/* ── Tab: Tips ─────────────────────────────────────── */}
      {tab === 'tips' && (
        <div className="max-w-2xl">
          <h2 className="text-xl font-bold text-white mb-4">💡 Essential Travel Tips</h2>
          <div className="space-y-3">
            {plan.tips.map((tip, i) => (
              <div key={i} className="flex gap-4 rounded-2xl border border-white/10 bg-slate-900 p-4">
                <div className="h-7 w-7 rounded-full bg-amber-400 flex items-center justify-center text-slate-950 font-bold text-sm shrink-0">
                  {i + 1}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
