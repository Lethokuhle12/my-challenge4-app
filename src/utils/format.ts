export const toF = (c: number) => (c * 9) / 5 + 32;
export const toMPH = (kmh: number) => kmh / 1.609;
export const kmhToMs = (kmh: number) => kmh / 3.6;


export function wmoToEmoji(code?: number): string {
// Minimal mapping
if (code === undefined) return '❓';
if ([0].includes(code)) return '☀️';
if ([1, 2, 3].includes(code)) return '🌤️';
if ([45, 48].includes(code)) return '🌫️';
if ([51, 53, 55, 61, 63, 65].includes(code)) return '🌧️';
if ([71, 73, 75].includes(code)) return '🌨️';
if ([95, 96, 99].includes(code)) return '⛈️';
return '☁️';
}