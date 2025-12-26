import { Router } from 'express';
import axios from 'axios';
import { config } from '../config/env.js';
import { getDatabase } from '../config/database.js';
import { logger } from '../config/logger.js';
import type { WeatherData, ForecastData } from '@family-dashboard/shared';

const router = Router();

// Get location from settings
function getLocation(): string {
  const db = getDatabase();
  const setting = db.prepare('SELECT value FROM settings WHERE key = ?').get('location') as { value: string } | undefined;
  return setting?.value || 'New York, NY';
}

// GET /api/weather/current?location={location}
router.get('/current', async (req, res, next) => {
  try {
    const location = (req.query.location as string) || getLocation();

    // If no API key, return mock data
    if (!config.WEATHER_API_KEY) {
      logger.warn('No WEATHER_API_KEY configured, returning mock data');
      res.json({
        success: true,
        data: {
          location,
          temperature: 72,
          feelsLike: 70,
          humidity: 45,
          windSpeed: 8,
          description: 'Partly Cloudy (Mock Data - Add WEATHER_API_KEY)',
          icon: '02d',
          sunrise: new Date().toISOString(),
          sunset: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      });
      return;
    }

    // Check cache first
    const db = getDatabase();
    const cached = db.prepare(`
      SELECT data, cached_at FROM weather_cache
      WHERE location = ? AND cached_at > datetime('now', '-30 minutes')
    `).get(location) as { data: string; cached_at: string } | undefined;

    if (cached) {
      res.json({
        success: true,
        data: JSON.parse(cached.data),
      });
      return;
    }

    // Call OpenWeatherMap API
    const response = await axios.get(`${config.WEATHER_API_BASE_URL}/weather`, {
      params: {
        q: location,
        appid: config.WEATHER_API_KEY,
        units: 'imperial', // TODO: Read from settings
      },
    });

    const data = response.data;

    const weatherData: WeatherData = {
      location: `${data.name}, ${data.sys?.country || ''}`,
      temperature: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      windSpeed: Math.round(data.wind.speed),
      description: data.weather[0]?.description || 'Unknown',
      icon: data.weather[0]?.icon || '01d',
      sunrise: new Date(data.sys.sunrise * 1000).toISOString(),
      sunset: new Date(data.sys.sunset * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Cache the result
    db.prepare(`
      INSERT OR REPLACE INTO weather_cache (location, data, cached_at)
      VALUES (?, ?, datetime('now'))
    `).run(location, JSON.stringify(weatherData));

    res.json({
      success: true,
      data: weatherData,
    });
  } catch (error: any) {
    logger.error({ err: error }, 'Weather API error');

    // Return error with helpful message
    if (error.response?.status === 401) {
      res.status(401).json({
        success: false,
        error: 'Invalid API key',
        message: 'Your WEATHER_API_KEY is invalid. Get one at openweathermap.org',
      });
    } else if (error.response?.status === 404) {
      res.status(404).json({
        success: false,
        error: 'Location not found',
        message: `Could not find weather for "${req.query.location || getLocation()}"`,
      });
    } else {
      next(error);
    }
  }
});

// GET /api/weather/forecast?location={location}
router.get('/forecast', async (req, res, next) => {
  try {
    const location = (req.query.location as string) || getLocation();

    if (!config.WEATHER_API_KEY) {
      res.json({
        success: true,
        data: {
          location,
          days: [],
          updatedAt: new Date().toISOString(),
        },
      });
      return;
    }

    const response = await axios.get(`${config.WEATHER_API_BASE_URL}/forecast`, {
      params: {
        q: location,
        appid: config.WEATHER_API_KEY,
        units: 'imperial',
        cnt: 40, // 5 days * 8 (3-hour intervals)
      },
    });

    const data = response.data;

    // Group by day and get min/max temps
    const dailyData: Record<string, any> = {};

    for (const item of data.list) {
      const date = item.dt_txt.split(' ')[0];
      if (!dailyData[date]) {
        dailyData[date] = {
          date,
          temps: [],
          descriptions: [],
          icons: [],
          precipitation: 0,
        };
      }
      dailyData[date].temps.push(item.main.temp);
      dailyData[date].descriptions.push(item.weather[0]?.description);
      dailyData[date].icons.push(item.weather[0]?.icon);
      dailyData[date].precipitation += item.pop || 0;
    }

    const days = Object.values(dailyData).slice(0, 5).map((day: any) => ({
      date: day.date,
      tempMin: Math.round(Math.min(...day.temps)),
      tempMax: Math.round(Math.max(...day.temps)),
      description: day.descriptions[Math.floor(day.descriptions.length / 2)],
      icon: day.icons[Math.floor(day.icons.length / 2)],
      precipitation: Math.round((day.precipitation / day.temps.length) * 100),
    }));

    const forecastData: ForecastData = {
      location: `${data.city.name}, ${data.city.country}`,
      days,
      updatedAt: new Date().toISOString(),
    };

    res.json({
      success: true,
      data: forecastData,
    });
  } catch (error) {
    logger.error({ err: error }, 'Forecast API error');
    next(error);
  }
});

export { router as weatherRoutes };
