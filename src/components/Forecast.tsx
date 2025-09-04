import type {
  DailyForecastPoint,
  HourlyForecastPoint,
  Units,
} from "../types";
import { toF, toMPH } from "../utils/format";
import { useState } from "react";

interface Props {
  hourly: HourlyForecastPoint[];
  daily: DailyForecastPoint[];
  units: Units;
}

export default function Forecast({ hourly, daily, units }: Props) {
  const [mode, setMode] = useState<"hourly" | "daily">("hourly");

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h3>Forecast</h3>
        <div className="row">
          <button
            className="button"
            onClick={() => setMode("hourly")}
            style={{ opacity: mode === "hourly" ? 1 : 0.6 }}
          >
            Hourly
          </button>
          <button
            className="button"
            onClick={() => setMode("daily")}
            style={{ opacity: mode === "daily" ? 1 : 0.6 }}
          >
            Daily
          </button>
        </div>
      </div>

      {mode === "hourly" ? (
        <div className="kv">
          {hourly.slice(0, 24).map((h) => (
            <div className="item" key={h.time}>
              <div className="key">
                {new Date(h.time).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
              <div className="val">
                {units === "metric"
                  ? `${Math.round(h.temperature)}°C`
                  : `${Math.round(toF(h.temperature))}°F`}
              </div>
              {h.humidity != null && (
                <div className="key">💧 {h.humidity}%</div>
              )}
              {h.windspeed != null && (
                <div className="key">
                  💨{" "}
                  {units === "metric"
                    ? Math.round(h.windspeed) + " km/h"
                    : Math.round(toMPH(h.windspeed)) + " mph"}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="kv">
          {daily.slice(0, 7).map((d) => (
            <div className="item" key={d.date}>
              <div className="key">
                {new Date(d.date).toLocaleDateString(undefined, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </div>
              <div className="val">
                {units === "metric"
                  ? `${Math.round(d.tmin)}°C / ${Math.round(d.tmax)}°C`
                  : `${Math.round(toF(d.tmin))}°F / ${Math.round(
                      toF(d.tmax)
                    )}°F`}
              </div>
              {d.windspeed_max != null && (
                <div className="key">
                  💨{" "}
                  {units === "metric"
                    ? Math.round(d.windspeed_max) + " km/h"
                    : Math.round(toMPH(d.windspeed_max)) + " mph"}
                </div>
              )}
              {d.precipitation_probability_mean != null && (
                <div className="key">
                  ☔ {Math.round(d.precipitation_probability_mean)}%
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
