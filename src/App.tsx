// src/App.tsx
import { useEffect, useMemo, useState } from "react";
import SearchBar from "./components/SearchBar";
import SavedLocations from "./components/SavedLocations";
import ThemeToggle from "./components/ThemeToggle";
import UnitToggle from "./components/UnitToggle";
import WeatherNow from "./components/WeatherNow";
import Forecast from "./components/Forecast";
import { useLocalStorage } from "./hooks/useLocalStorage";
import type { ForecastBundle, LocationItem, Units } from "./types";
import { fetchForecast, fetchSevereAlerts } from "./services/weather";
import { reverseGeocode } from "./services/geocoding";
import {
  ensureNotificationPermission,
  notifySevereAlerts,
} from "./notifications";
import './styles.css';

export default function App() {
  const [units] = useLocalStorage<Units>("units", "metric");
  const [saved, setSaved] = useLocalStorage<LocationItem[]>(
    "savedLocations",
    []
  );
  const [active, setActive] = useLocalStorage<LocationItem | null>(
    "activeLocation",
    null
  );
  const [data, setData] = useState<ForecastBundle | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locName = active?.name ?? "—";

  // Cache key per location
  const cacheKey = useMemo(
    () => (active ? `cache:${active.id}` : ""),
    [active]
  );

  async function loadForecast(loc: LocationItem) {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchForecast(loc.latitude, loc.longitude);
      setData(result);
      localStorage.setItem(
        `cache:${loc.id}`,
        JSON.stringify({ ts: Date.now(), result })
      );

      // Severe alerts
      const alerts = await fetchSevereAlerts(loc.latitude, loc.longitude);
      if (alerts.length) {
        await ensureNotificationPermission();
        notifySevereAlerts(alerts, loc.name);
      }
    } catch (e: any) {
      setError(e?.message ?? "Failed to load");
      // Fallback to cached if available
      const cached = localStorage.getItem(`cache:${loc.id}`);
      if (cached) {
        const { result } = JSON.parse(cached);
        setData(result);
      }
    } finally {
      setLoading(false);
    }
  }

  // On mount: try geolocation or fallback
  useEffect(() => {
    (async () => {
      if (active) {
        loadForecast(active);
        return;
      }
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const { latitude: lat, longitude: lon } = pos.coords;
            const name = await reverseGeocode(lat, lon);
            const loc: LocationItem = {
              id: `${lat},${lon}`,
              name,
              latitude: lat,
              longitude: lon,
            };
            setActive(loc);
            loadForecast(loc);
          },
          () => {
            const loc: LocationItem = {
              id: "-26.20,28.05",
              name: "Johannesburg, ZA",
              latitude: -26.2,
              longitude: 28.05,
            };
            setActive(loc);
            loadForecast(loc);
          }
        );
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function addLocation(loc: LocationItem) {
    setActive(loc);
    loadForecast(loc);
    if (!saved.find((s) => s.id === loc.id))
      setSaved([loc, ...saved].slice(0, 8));
  }

  function removeLocation(id: string) {
    setSaved(saved.filter((s) => s.id !== id));
    if (active?.id === id) {
      const next = saved.find((s) => s.id !== id);
      if (next) {
        setActive(next);
        loadForecast(next);
      }
    }
  }

  return (
    <div className="container">
      <header className="header">
        <div className="brand">
          <span>🌦️</span>
          <h1>Weather</h1>
        </div>
        <div className="controls">
          <UnitToggle />
          <ThemeToggle />
        </div>
      </header>

      <div className="grid" style={{ marginTop: "1rem" }}>
        <main className="col">
          <SearchBar onSelect={addLocation} />

          {loading && <div className="card">Loading…</div>}
          {error && (
            <div
              className="card"
              style={{ borderColor: "#f66", color: "#fdd" }}
            >
              ⚠️ {error}
            </div>
          )}

          {data && active && (
            <>
              <WeatherNow
                current={data.current}
                units={units}
                locationName={locName}
              />
              <Forecast
                hourly={data.hourly}
                daily={data.daily}
                units={units}
              />
            </>
          )}
        </main>

        <aside className="col">
          <SavedLocations
            items={saved}
            onPick={(l) => {
              setActive(l);
              loadForecast(l);
            }}
            onRemove={removeLocation}
          />

          {active && (
            <div className="card">
              <h3>Active Location</h3>
              <div className="pill">{active.name}</div>
              <div className="kv" style={{ marginTop: ".5rem" }}>
                <div className="item">
                  <div className="key">Latitude</div>
                  <div className="val">{active.latitude.toFixed(2)}</div>
                </div>
                <div className="item">
                  <div className="key">Longitude</div>
                  <div className="val">{active.longitude.toFixed(2)}</div>
                </div>
                {cacheKey && (
                  <div className="item">
                    <div className="key">Cached</div>
                    <div className="val">
                      {localStorage.getItem(cacheKey) ? "Yes" : "No"}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="footer">
            Data: Open-Meteo • Caches offline • Alerts use browser notifications
          </div>
        </aside>
      </div>
    </div>
  );
}
