import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService } from '@/services/api';
import { useAuth } from './AuthContext';

interface WeatherData {
  detailedForecast: string;
  insight: string;
  loading: boolean;
  error?: string;
}

interface WeatherContextType extends WeatherData {
  refreshWeather: () => void;
}

const WeatherContext = createContext<WeatherContextType | undefined>(undefined);

export const WeatherProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [detailedForecast, setDetailedForecast] = useState('');
  const [insight, setInsight] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [lastFetched, setLastFetched] = useState<number | null>(null);

  const fetchWeather = async (force = false) => {
    if (!user?.location?.latitude || !user?.location?.longitude) {
      setError('No location available');
      setDetailedForecast('');
      setInsight('');
      return;
    }
    // Only fetch if never fetched, or if forced, or if last fetch was > 2 hours ago
    const now = Date.now();
    if (!force && lastFetched && (now - lastFetched < 2 * 60 * 60 * 1000)) {
      return; // Use cached data
    }
    setLoading(true);
    setError(undefined);
    try {
      const res = await apiService.getWeatherData(user.location.latitude, user.location.longitude, user.ndvi || 0, user.ndwi || 0, user.bsi || 0);
      // Handle case where backend returns a JSON string block (e.g. starts with '```json')
      let forecast = res.detailedForecast;
      let insightText = res.insight;
      // If forecast is a code block, extract the JSON
      if (typeof forecast === 'string' && forecast.trim().startsWith('```json')) {
        const match = forecast.match(/```json\s*([\s\S]*?)```/);
        if (match && match[1]) {
          try {
            const parsed = JSON.parse(match[1]);
            forecast = parsed.detailedForecast || '';
            insightText = parsed.insight || insightText;
          } catch {}
        }
      }
      setDetailedForecast(typeof forecast === 'string' ? forecast : JSON.stringify(forecast));
      setInsight(typeof insightText === 'string' ? insightText : JSON.stringify(insightText));
      setLastFetched(now);
    } catch (e: any) {
      setError(e.message || 'Failed to fetch weather');
      setDetailedForecast('');
      setInsight('');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (
      user &&
      user.location &&
      user.location.latitude !== 0 &&
      user.location.longitude !== 0
    ) {
      fetchWeather();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.location?.latitude, user?.location?.longitude, user]);

  return (
    <WeatherContext.Provider value={{ detailedForecast, insight, loading, error, refreshWeather: () => fetchWeather(true) }}>
      {children}
    </WeatherContext.Provider>
  );
};

export function useWeather() {
  const context = useContext(WeatherContext);
  if (!context) {
    throw new Error('useWeather must be used within a WeatherProvider');
  }
  return context;
}
