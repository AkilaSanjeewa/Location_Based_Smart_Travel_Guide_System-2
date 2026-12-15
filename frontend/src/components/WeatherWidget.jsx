import { useEffect, useState } from 'react';

const WMO = {
  0:  { label: 'Clear Sky',       icon: '☀️' },
  1:  { label: 'Mainly Clear',    icon: '🌤️' },
  2:  { label: 'Partly Cloudy',   icon: '⛅' },
  3:  { label: 'Overcast',        icon: '☁️' },
  45: { label: 'Foggy',           icon: '🌫️' },
  48: { label: 'Icy Fog',         icon: '🌫️' },
  51: { label: 'Light Drizzle',   icon: '🌦️' },
  61: { label: 'Light Rain',      icon: '🌧️' },
  63: { label: 'Moderate Rain',   icon: '🌧️' },
  65: { label: 'Heavy Rain',      icon: '⛈️' },
  80: { label: 'Rain Showers',    icon: '🌦️' },
  95: { label: 'Thunderstorm',    icon: '⛈️' },
};
const getWMO = (code) => WMO[code] ?? { label: 'Unknown', icon: '🌡️' };

export default function WeatherWidget({ compact = false }) {
  const [weather, setWeather]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchWeather = () => {
    setLoading(true);
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=7.9403&longitude=81.0188' +
      '&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,apparent_temperature' +
      '&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max' +
      '&timezone=Asia%2FColombo&forecast_days=4'
    )
      .then(r => r.json())
      .then(data => {
        setWeather(data);
        setLastUpdated(new Date());
        setError(false);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchWeather();
    const interval = setInterval(fetchWeather, 10 * 60 * 1000); // refresh every 10 min
    return () => clearInterval(interval);
  }, []);

  if (loading) return (
    <div className={`rounded-xl border border-white/10 bg-slate-900 animate-pulse ${compact ? 'p-3' : 'p-5'}`}>
      <div className="h-4 bg-slate-800 rounded w-1/2 mb-2" />
      <div className="h-8 bg-slate-800 rounded w-1/3" />
    </div>
  );

  if (error) return (
    <div className={`rounded-xl border border-white/10 bg-slate-900 ${compact ? 'p-3' : 'p-5'} text-xs text-slate-500`}>
      ⚠️ Weather unavailable
    </div>
  );

  const cur = weather.current;
  const daily = weather.daily;
  const wmo = getWMO(cur.weather_code);
  const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  if (compact) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900/80 backdrop-blur px-4 py-2.5">
        <span className="text-2xl">{wmo.icon}</span>
        <div>
          <p className="text-sm font-bold text-white">{Math.round(cur.temperature_2m)}°C</p>
          <p className="text-[11px] text-slate-400">Polonnaruwa · {wmo.label}</p>
        </div>
        <button onClick={fetchWeather} className="ml-auto text-slate-600 hover:text-slate-300 transition text-sm" title="Refresh">↻</button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900 p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Live Weather</p>
          <p className="text-sm font-semibold text-white mt-0.5">📍 Polonnaruwa, Sri Lanka</p>
        </div>
        <button onClick={fetchWeather} title="Refresh" className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-400 hover:text-white hover:bg-white/10 transition">
          ↻ Refresh
        </button>
      </div>

      {/* Current */}
      <div className="flex items-center gap-5">
        <span className="text-5xl">{wmo.icon}</span>
        <div>
          <p className="text-4xl font-extrabold text-white">{Math.round(cur.temperature_2m)}°C</p>
          <p className="text-sm text-slate-400">{wmo.label}</p>
          <p className="text-xs text-slate-500 mt-0.5">Feels like {Math.round(cur.apparent_temperature)}°C</p>
        </div>
        <div className="ml-auto grid grid-cols-1 gap-1 text-right">
          <p className="text-xs text-slate-400">💧 {cur.relative_humidity_2m}% humidity</p>
          <p className="text-xs text-slate-400">💨 {cur.wind_speed_10m} km/h wind</p>
          <p className="text-xs text-slate-400">🌧 {cur.precipitation} mm rain</p>
        </div>
      </div>

      {/* 4-day forecast */}
      <div className="grid grid-cols-4 gap-2 pt-3 border-t border-white/10">
        {daily.time.slice(0, 4).map((date, i) => {
          const d = new Date(date);
          const icon = getWMO(daily.weather_code[i]).icon;
          return (
            <div key={date} className="rounded-xl border border-white/10 bg-white/5 p-2 text-center">
              <p className="text-[11px] text-slate-500 font-semibold">{i === 0 ? 'Today' : days[d.getDay()]}</p>
              <p className="text-xl my-1">{icon}</p>
              <p className="text-xs font-bold text-white">{Math.round(daily.temperature_2m_max[i])}°</p>
              <p className="text-[11px] text-slate-500">{Math.round(daily.temperature_2m_min[i])}°</p>
              <p className="text-[11px] text-cyan-400 mt-0.5">{daily.precipitation_probability_max[i]}%💧</p>
            </div>
          );
        })}
      </div>

      {lastUpdated && (
        <p className="text-[11px] text-slate-600 text-right">
          Updated {lastUpdated.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </p>
      )}
    </div>
  );
}
