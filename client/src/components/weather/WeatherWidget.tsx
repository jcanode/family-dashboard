import { useQuery } from '@tanstack/react-query';
import { fetchApi } from '@/services/api';
import { Card, LoadingSpinner, ErrorDisplay } from '@/components/common';
import type { WeatherData, ForecastData } from '@family-dashboard/shared';
import dayjs, { Dayjs } from 'dayjs';

interface WeatherWidgetProps {
  selectedDate: Dayjs;
}

export default function WeatherWidget({ selectedDate }: WeatherWidgetProps) {
  const isToday = selectedDate.isSame(dayjs(), 'day');
  const dateStr = selectedDate.format('YYYY-MM-DD');

  // Fetch current weather
  const { data: currentWeather, isLoading: currentLoading, error: currentError, refetch: refetchCurrent } = useQuery({
    queryKey: ['weather'],
    queryFn: () => fetchApi<WeatherData>('/weather/current'),
    refetchInterval: 1000 * 60 * 30, // 30 minutes
  });

  // Fetch forecast for future dates
  const { data: forecast, isLoading: forecastLoading, error: forecastError, refetch: refetchForecast } = useQuery({
    queryKey: ['weather-forecast'],
    queryFn: () => fetchApi<ForecastData>('/weather/forecast'),
    refetchInterval: 1000 * 60 * 30, // 30 minutes
    enabled: !isToday, // Only fetch if not today
  });

  const isLoading = isToday ? currentLoading : (currentLoading || forecastLoading);
  const error = isToday ? currentError : (currentError || forecastError);
  const refetch = () => {
    refetchCurrent();
    if (!isToday) refetchForecast();
  };

  // Get forecast for selected date
  const forecastDay = forecast?.days?.find(d => d.date === dateStr);

  if (isLoading) {
    return (
      <Card className="widget" title="Weather">
        <LoadingSpinner className="h-32" />
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="widget" title="Weather">
        <ErrorDisplay message="Failed to load weather" onRetry={() => refetch()} />
      </Card>
    );
  }

  // Show current weather for today
  if (isToday) {
    return (
      <Card className="widget" title="Weather">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-4xl font-bold text-gray-900 dark:text-white">
              {currentWeather?.temperature}°F
            </div>
            <div className="text-gray-500 dark:text-gray-400 mt-1">
              Feels like {currentWeather?.feelsLike}°F
            </div>
            <div className="text-gray-600 dark:text-gray-300 capitalize mt-2">
              {currentWeather?.description}
            </div>
          </div>
          <div className="text-6xl">
            {getWeatherEmoji(currentWeather?.icon || '')}
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500 dark:text-gray-400">Humidity</span>
              <div className="font-medium">{currentWeather?.humidity}%</div>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Wind</span>
              <div className="font-medium">{currentWeather?.windSpeed} mph</div>
            </div>
          </div>
        </div>
        <div className="mt-2 text-xs text-gray-400">
          {currentWeather?.location}
        </div>
      </Card>
    );
  }

  // Show forecast for future dates
  if (!forecastDay) {
    return (
      <Card className="widget" title={`Weather - ${selectedDate.format('MMM D')}`}>
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <div className="text-4xl mb-2">📅</div>
          <p>No forecast available for this date</p>
          <p className="text-sm mt-1">Forecasts available up to 5 days ahead</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="widget" title={`Weather - ${selectedDate.format('MMM D')}`}>
      <div className="flex items-center justify-between">
        <div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">
            {forecastDay.tempMax}° / {forecastDay.tempMin}°F
          </div>
          <div className="text-gray-500 dark:text-gray-400 mt-1">
            High / Low
          </div>
          <div className="text-gray-600 dark:text-gray-300 capitalize mt-2">
            {forecastDay.description}
          </div>
        </div>
        <div className="text-6xl">
          {getWeatherEmoji(forecastDay.icon || '')}
        </div>
      </div>
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500 dark:text-gray-400">Precipitation</span>
            <div className="font-medium">{forecastDay.precipitation}%</div>
          </div>
          <div>
            <span className="text-gray-500 dark:text-gray-400">Day</span>
            <div className="font-medium">{selectedDate.format('dddd')}</div>
          </div>
        </div>
      </div>
      <div className="mt-2 text-xs text-gray-400">
        {currentWeather?.location} • Forecast
      </div>
    </Card>
  );
}

function getWeatherEmoji(icon: string): string {
  const iconMap: Record<string, string> = {
    '01d': '☀️',
    '01n': '🌙',
    '02d': '⛅',
    '02n': '☁️',
    '03d': '☁️',
    '03n': '☁️',
    '04d': '☁️',
    '04n': '☁️',
    '09d': '🌧️',
    '09n': '🌧️',
    '10d': '🌦️',
    '10n': '🌧️',
    '11d': '⛈️',
    '11n': '⛈️',
    '13d': '❄️',
    '13n': '❄️',
    '50d': '🌫️',
    '50n': '🌫️',
  };
  return iconMap[icon] || '🌤️';
}
