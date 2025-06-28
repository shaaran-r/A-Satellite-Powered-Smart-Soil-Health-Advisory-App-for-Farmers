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

  const fetchWeather = async () => {
    if (!user?.location?.latitude || !user?.location?.longitude) {
      setError('No location available');
      setDetailedForecast('');
      setInsight('');
      return;
    }
    setLoading(true);
    setError(undefined);
    try {
      const res = await apiService.getWeatherData(user.location.latitude, user.location.longitude);
      setDetailedForecast(res.detailedForecast || '');
      setInsight(res.insight || '');
    } catch (e: any) {
      setError(e.message || 'Failed to fetch weather');
      setDetailedForecast('');
      setInsight('');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
    // Only re-fetch if location changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.location?.latitude, user?.location?.longitude]);

  return (
    <WeatherContext.Provider value={{ detailedForecast, insight, loading, error, refreshWeather: fetchWeather }}>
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
