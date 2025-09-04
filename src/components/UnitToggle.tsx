import { useLocalStorage } from "../hooks/useLocalStorage";
import type { Units } from "../types";

export default function UnitToggle() {
  const [units, setUnits] = useLocalStorage<Units>("units", "metric");

  return (
    <button
      className="button"
      onClick={() =>
        setUnits(units === "metric" ? "imperial" : "metric")
      }
      title="Toggle units"
    >
      {units === "metric" ? "°C / km/h" : "°F / mph"}
    </button>
  );
}
