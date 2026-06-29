import React, { useState, useEffect } from 'react';
import { fetchWeather } from '../utils/WeatherService';

interface WeatherData {
  temperature: number;
  condition: string;
  description: string;
  emoji: string;
  humidity: number;
  windSpeed: number;
  city: string;
  greeting: string;
  activitySuggestion: string;
  isGoodForOutdoor: boolean;
}

export const WeatherWidget: React.FC = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadWeather = async () => {
      setLoading(true);
      const data = await fetchWeather();
      if (data) {
        setWeather(data);
      }
      setLoading(false);
    };

    loadWeather();
    
    // Refresh weather every 30 minutes
    const interval = setInterval(loadWeather, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="bg-gradient-to-r from-cyan-600/20 to-purple-600/20 rounded-2xl p-4 border border-cyan-500/20 animate-pulse">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-[#162241] rounded-xl" />
          <div className="flex-1">
            <div className="h-4 bg-[#162241] rounded w-3/4 mb-2" />
            <div className="h-3 bg-[#162241] rounded w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  if (!weather) return null;

  return (
    <div className="bg-gradient-to-r from-cyan-600/20 to-purple-600/20 rounded-2xl p-4 border border-cyan-500/20">
      <div className="flex items-center gap-4">
        {/* Weather Icon */}
        <div className="text-center">
          <span className="text-4xl block">{weather.emoji}</span>
          <span className="text-xs text-slate-400">{weather.city}</span>
        </div>

        {/* Weather Info */}
        <div className="flex-1">
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-2xl font-bold text-white">{weather.temperature}°C</span>
            <span className="text-sm text-slate-400">{weather.condition}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>💧 {weather.humidity}%</span>
            <span>💨 {Math.round(weather.windSpeed)} km/h</span>
          </div>
        </div>

        {/* Outdoor Badge */}
        <div className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
          weather.isGoodForOutdoor
            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            : 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
        }`}>
          {weather.isGoodForOutdoor ? '🏃 Outdoor' : '🏠 Indoor'}
        </div>
      </div>

      {/* Activity Suggestion */}
      <div className="mt-3 pt-3 border-t border-[#1e3a5f]/50">
        <p className="text-xs text-cyan-300">
          💡 {weather.activitySuggestion}
        </p>
      </div>
    </div>
  );
};

// Export greeting separately for use in welcome banner
export const useWeatherGreeting = () => {
  const [greeting, setGreeting] = useState('');
  const [weatherEmoji, setWeatherEmoji] = useState('☀️');

  useEffect(() => {
    const loadGreeting = async () => {
      const data = await fetchWeather();
      if (data) {
        setGreeting(data.greeting);
        setWeatherEmoji(data.emoji);
      }
    };
    loadGreeting();
  }, []);

  return { greeting, weatherEmoji };
};
