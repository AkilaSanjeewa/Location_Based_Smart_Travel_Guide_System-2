const https = require('https');

/**
 * Fetch weather data from OpenWeatherMap API
 */
const fetchWeather = (url) =>
  new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch {
          reject(new Error('Invalid JSON from weather API'));
        }
      });
    }).on('error', reject);
  });

/**
 * GET /api/weather?lat=xx&lon=yy or ?city=CityName
 */
const getWeather = async (req, res) => {
  try {
    const { lat, lon, city } = req.query;
    const apiKey = process.env.WEATHER_API_KEY;

    if (!apiKey) {
      return res.status(503).json({ error: 'Weather service not configured.' });
    }

    let url;
    if (city) {
      url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
    } else if (lat && lon) {
      url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    } else {
      return res.status(400).json({ error: 'Provide either city or lat/lon parameters.' });
    }

    const data = await fetchWeather(url);

    if (data.cod !== 200) {
      return res.status(400).json({ error: data.message || 'City not found.' });
    }

    res.json({
      weather: {
        city: data.name,
        country: data.sys.country,
        temperature: Math.round(data.main.temp),
        feels_like: Math.round(data.main.feels_like),
        humidity: data.main.humidity,
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        icon_url: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
        wind_speed: data.wind.speed,
        visibility: data.visibility / 1000,
        condition: data.weather[0].main,
        sunrise: new Date(data.sys.sunrise * 1000).toLocaleTimeString(),
        sunset: new Date(data.sys.sunset * 1000).toLocaleTimeString(),
      },
    });
  } catch (error) {
    console.error('Weather error:', error);
    res.status(500).json({ error: 'Failed to fetch weather data.' });
  }
};

/**
 * GET /api/weather/forecast?lat=xx&lon=yy
 */
const getForecast = async (req, res) => {
  try {
    const { lat, lon, city } = req.query;
    const apiKey = process.env.WEATHER_API_KEY;

    if (!apiKey) return res.status(503).json({ error: 'Weather service not configured.' });

    let url;
    if (city) {
      url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&cnt=40`;
    } else {
      url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&cnt=40`;
    }

    const data = await fetchWeather(url);

    // Group by day
    const dailyMap = {};
    (data.list || []).forEach((item) => {
      const date = item.dt_txt.split(' ')[0];
      if (!dailyMap[date]) {
        dailyMap[date] = { date, temps: [], descriptions: [], icons: [] };
      }
      dailyMap[date].temps.push(item.main.temp);
      dailyMap[date].descriptions.push(item.weather[0].description);
      dailyMap[date].icons.push(item.weather[0].icon);
    });

    const forecast = Object.values(dailyMap).slice(0, 5).map((day) => ({
      date: day.date,
      min_temp: Math.round(Math.min(...day.temps)),
      max_temp: Math.round(Math.max(...day.temps)),
      description: day.descriptions[Math.floor(day.descriptions.length / 2)],
      icon: day.icons[Math.floor(day.icons.length / 2)],
      icon_url: `https://openweathermap.org/img/wn/${day.icons[Math.floor(day.icons.length / 2)]}@2x.png`,
    }));

    res.json({ forecast });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch forecast.' });
  }
};

module.exports = { getWeather, getForecast };
