// src/services/weather.ts
import type { ForecastBundle, SevereAlert } from '../types';

/**
 * Fetch forecast (hourly, daily + current) from Open-Meteo.
 * This function is defensive about field names because Open-Meteo
 * responses can expose `current` or `current_weather` and slightly
 * different variable keys in some docs/examples.
 *
 * Docs: https://open-meteo.com/en/docs
 */
export async function fetchForecast(lat: number, lon: number): Promise<ForecastBundle> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(lat));
  url.searchParams.set('longitude', String(lon));

  // Request current variables + hourly + daily. Names match Open-Meteo docs.
  url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,wind_speed_10m,weathercode,time');
  url.searchParams.set('hourly', 'temperature_2m,relative_humidity_2m,wind_speed_10m,time');
  url.searchParams.set('daily', 'temperature_2m_max,temperature_2m_min,wind_speed_10m_max,precipitation_probability_mean,time');
  url.searchParams.set('timezone', 'auto');

  const res = await fetch(url.toString());
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Open-Meteo fetch error ${res.status}: ${body}`);
  }

  const data: any = await res.json();

  // Defensive helpers to read multiple possible key names
  const get = (obj: any, ...keys: string[]) => {
    for (const k of keys) if (obj && obj[k] !== undefined) return obj[k];
    return undefined;
  };

  // Build `current` by checking multiple possible shapes
  const currSrc = data.current ?? data.current_weather ?? {};
  const current = {
    temperature: get(currSrc, 'temperature_2m', 'temperature') ?? get(data, 'hourly', 'temperature_2m')?.[0] ?? 0,
    windspeed: get(currSrc, 'wind_speed_10m', 'windspeed', 'wind_speed') ?? get(data, 'hourly', 'wind_speed_10m')?.[0] ?? 0,
    winddirection: get(currSrc, 'wind_direction_10m', 'winddirection') ?? undefined,
    weathercode: get(currSrc, 'weathercode', 'weather_code') ?? undefined,
    humidity: get(currSrc, 'relative_humidity_2m', 'relativehumidity_2m') ?? get(data, 'hourly', 'relative_humidity_2m')?.[0] ?? undefined,
    time: get(currSrc, 'time') ?? get(data, 'hourly', 'time')?.[0] ?? new Date().toISOString(),
  };

  // hourly: convert arrays into list of points
  const hourly: any[] = [];
  if (data?.hourly?.time?.length) {
    const times: string[] = data.hourly.time;
    for (let i = 0; i < times.length; i++) {
      hourly.push({
        time: times[i],
        temperature: get(data.hourly, 'temperature_2m')?.[i],
        humidity: get(data.hourly, 'relative_humidity_2m', 'relativehumidity_2m')?.[i],
        windspeed: get(data.hourly, 'wind_speed_10m')?.[i] ?? get(data.hourly, 'wind_speed')?.[i],
      });
    }
  }

  // daily: same idea
  const daily: any[] = [];
  if (data?.daily?.time?.length) {
    const dTimes: string[] = data.daily.time;
    for (let i = 0; i < dTimes.length; i++) {
      daily.push({
        date: dTimes[i],
        tmin: get(data.daily, 'temperature_2m_min')?.[i],
        tmax: get(data.daily, 'temperature_2m_max')?.[i],
        windspeed_max: get(data.daily, 'wind_speed_10m_max')?.[i] ?? get(data.daily, 'wind_speed_max')?.[i],
        precipitation_probability_mean: get(data.daily, 'precipitation_probability_mean')?.[i] ?? undefined,
      });
    }
  }

  return {
    current,
    hourly,
    daily,
    timezone: data.timezone ?? 'UTC',
  } as ForecastBundle;
}

/**
 * Try to fetch warnings/alerts. Many Open-Meteo installations don't expose
 * rich global alerts; this function is tolerant — it returns [] on failure.
 */
export async function fetchSevereAlerts(lat: number, lon: number): Promise<SevereAlert[]> {
  try {
    const url = new URL('https://api.open-meteo.com/v1/warnings');
    url.searchParams.set('latitude', String(lat));
    url.searchParams.set('longitude', String(lon));
    url.searchParams.set('language', 'en');

    const res = await fetch(url.toString());
    if (!res.ok) return []; // endpoint might not exist or return 404/no-data

    const data: any = await res.json();
    const warnings = data?.warnings ?? data?.alerts ?? [];
    if (!Array.isArray(warnings)) return [];

    return warnings.map((a: any) => ({
      event: a.event ?? a.headline ?? a.title ?? 'Severe Weather',
      headline: a.headline ?? a.title ?? '',
      description: a.description ?? a.message ?? '',
      severity: a.severity ?? a.level ?? '',
    }));
  } catch {
    return [];
  }
}
