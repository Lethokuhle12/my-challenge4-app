import type { CurrentWeather, Units } from "../types";
import { toF, toMPH, wmoToEmoji } from "../utils/format";

interface Props {
  current: CurrentWeather;
  units: Units;
  locationName: string;
}

export default function WeatherNow({ current, units, locationName }: Props) {
  const temp =
    units === "metric"
      ? `${Math.round(current.temperature)}°C`
      : `${Math.round(toF(current.temperature))}°F`;

  const wind =
    units === "metric"
      ? `${Math.round(current.windspeed)} km/h`
      : `${Math.round(toMPH(current.windspeed))} mph`;

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h3>Now — {locationName}</h3>
        <div className="pill">
          {new Date(current.time).toLocaleString()}
        </div>
      </div>
      <div className="row" style={{ alignItems: "center", gap: "1rem" }}>
        <div style={{ fontSize: "2.5rem" }}>
          {wmoToEmoji(current.weathercode)}
        </div>
        <div style={{ fontSize: "2.5rem", fontWeight: 700 }}>{temp}</div>
        <div className="pill">💨 {wind}</div>
        {current.humidity != null && (
          <div className="pill">💧 {current.humidity}%</div>
        )}
      </div>
    </div>
  );
}
