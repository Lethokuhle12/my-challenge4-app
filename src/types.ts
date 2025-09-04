export type Units = 'metric' | 'imperial';


export interface LocationItem {
id: string;
name: string; 
latitude: number;
longitude: number;
}


export interface CurrentWeather {
temperature: number;
windspeed: number; 
winddirection?: number;
weathercode?: number; 
humidity?: number; 
time: string; 
}


export interface HourlyForecastPoint {
time: string; 
temperature: number; 
humidity?: number; 
windspeed?: number; 
}


export interface DailyForecastPoint {
date: string; 
tmin: number;
tmax: number;
windspeed_max?: number;
precipitation_probability_mean?: number;
}


export interface ForecastBundle {
current: CurrentWeather;
hourly: HourlyForecastPoint[];
daily: DailyForecastPoint[];
timezone: string;
}


export interface SevereAlert {
event: string; 
headline?: string;
description?: string;
severity?: string; 
}