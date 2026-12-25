import React, { useState, useEffect } from 'react';
import { safeSetJSON, safeGetJSON } from '../utils/storage';
import { Sun, CloudSun, Cloud, CloudRain, CloudLightning, CloudFog, Snowflake, Thermometer } from 'lucide-react';

interface WeatherWidgetProps {
  lat: number;
  lng: number;
}

interface WeatherData {
  temp: number;
  weatherCode: number;
  humidity?: number;
  description: string;
  iconType: 'sun' | 'cloud-sun' | 'cloud' | 'rain' | 'thunder' | 'fog' | 'snow' | 'default';
}

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({ lat, lng }) => {
  const [weather, setWeather] = useState<WeatherData | null>(() => {
    return safeGetJSON<WeatherData | null>('hemmaty_weather_cache', null) ||
           safeGetJSON<WeatherData | null>('muslim_companion_weather_cache', null);
  });

  const [loading, setLoading] = useState<boolean>(!weather);

  useEffect(() => {
    let isMounted = true;

    const fetchWeather = async () => {
      try {
        setLoading(true);
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,weather_code`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Weather fetch failed');
        const data = await res.json();

        if (data && data.current) {
          const temp = Math.round(data.current.temperature_2m);
          const code = data.current.weather_code;
          const humidity = data.current.relative_humidity_2m;

          const info = getWeatherInfo(code);

          const weatherObj: WeatherData = {
            temp,
            weatherCode: code,
            humidity,
            description: info.label,
            iconType: info.iconType,
          };

          if (isMounted) {
            setWeather(weatherObj);
            safeSetJSON('hemmaty_weather_cache', weatherObj);
          }
        }
      } catch (err) {
        console.warn('Could not fetch weather data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchWeather();

    // Refresh weather every 30 minutes
    const interval = setInterval(fetchWeather, 30 * 60 * 1000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [lat, lng]);

  const getWeatherInfo = (code: number): { label: string; iconType: WeatherData['iconType'] } => {
    if (code === 0) return { label: 'مشمس', iconType: 'sun' };
    if (code >= 1 && code <= 2) return { label: 'صافٍ جزئياً', iconType: 'cloud-sun' };
    if (code === 3) return { label: 'غائم', iconType: 'cloud' };
    if (code === 45 || code === 48) return { label: 'ضبابي', iconType: 'fog' };
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { label: 'ممطر', iconType: 'rain' };
    if (code >= 71 && code <= 77) return { label: 'مثلج', iconType: 'snow' };
    if (code >= 95) return { label: 'عاصف', iconType: 'thunder' };
    return { label: 'معتدل', iconType: 'default' };
  };

  const renderIcon = (type: WeatherData['iconType']) => {
    switch (type) {
      case 'sun':
        return <Sun className="w-3 h-3 text-gold shrink-0" aria-hidden="true" />;
      case 'cloud-sun':
        return <CloudSun className="w-3 h-3 text-gold shrink-0" aria-hidden="true" />;
      case 'cloud':
        return <Cloud className="w-3 h-3 text-text-secondary shrink-0" aria-hidden="true" />;
      case 'rain':
        return <CloudRain className="w-3 h-3 text-info shrink-0" aria-hidden="true" />;
      case 'thunder':
        return <CloudLightning className="w-3 h-3 text-gold shrink-0" aria-hidden="true" />;
      case 'fog':
        return <CloudFog className="w-3 h-3 text-text-secondary shrink-0" aria-hidden="true" />;
      case 'snow':
        return <Snowflake className="w-3 h-3 text-info shrink-0" aria-hidden="true" />;
      default:
        return <Thermometer className="w-3 h-3 text-gold shrink-0" aria-hidden="true" />;
    }
  };

  if (!weather && loading) {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-sm leading-none font-medium bg-surface-raised text-text-secondary border border-line shrink-0">
        <Thermometer className="w-3 h-3 text-gold shrink-0" aria-hidden="true" />
        <span>الطقس...</span>
      </span>
    );
  }

  if (!weather) {
    return null;
  }

  return (
    <div 
      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-sm leading-none font-semibold bg-surface-raised text-text-primary border border-line shrink-0 cursor-help transition-colors"
      title={`حالة الطقس الآن: ${weather.description} | الحرارة: ${weather.temp}° مئوية${weather.humidity ? ` | الرطوبة: ${weather.humidity}%` : ''}`}
    >
      {renderIcon(weather.iconType)}
      <span className="font-mono dir-ltr">{weather.temp}°م</span>
      <span className="text-sm leading-none text-text-secondary hidden sm:inline">{weather.description}</span>
    </div>
  );
};
