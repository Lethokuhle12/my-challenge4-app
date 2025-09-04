import type { LocationItem } from '../types';


// Open-Meteo Geocoding API (no key): https://geocoding-api.open-meteo.com
export async function searchLocations(q: string): Promise<LocationItem[]> {
if (!q.trim()) return [];
const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
url.searchParams.set('name', q);
url.searchParams.set('count', '8');
url.searchParams.set('language', 'en');
const res = await fetch(url.toString());
if (!res.ok) throw new Error('Failed to search locations');
const data = await res.json();
const results = (data?.results || []) as any[];
return results.map((r) => ({
id: `${r.latitude},${r.longitude}`,
name: [r.name, r.admin1, r.country_code].filter(Boolean).join(', '),
latitude: r.latitude,
longitude: r.longitude,
}));
}


export async function reverseGeocode(lat: number, lon: number): Promise<string> {
const url = new URL('https://geocoding-api.open-meteo.com/v1/reverse');
url.searchParams.set('latitude', String(lat));
url.searchParams.set('longitude', String(lon));
url.searchParams.set('language', 'en');
const res = await fetch(url.toString());
if (!res.ok) return `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
const data = await res.json();
const r = data?.results?.[0];
return r ? [r.name, r.admin1, r.country_code].filter(Boolean).join(', ') : `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
}