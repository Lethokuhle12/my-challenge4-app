import { useEffect, useRef, useState } from "react";
import { searchLocations } from "../services/geocoding";
import type { LocationItem } from "../types";

interface Props {
  onSelect: (loc: LocationItem) => void;
}

export default function SearchBar({ onSelect }: Props) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<LocationItem[]>([]);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setTimeout(async () => {
      if (!q.trim()) {
        setResults([]);
        return;
      }
      try {
        const r = await searchLocations(q);
        setResults(r);
        setOpen(true);
      } catch {
        setResults([]);
      }
    }, 400);
    return () => clearTimeout(id);
  }, [q]);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    }
    window.addEventListener("click", handle);
    return () => window.removeEventListener("click", handle);
  }, []);

  return (
    <div className="card" ref={boxRef}>
      <input
        className="input"
        placeholder="Search city, e.g. Johannesburg"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {open && results.length > 0 && (
        <div className="card" style={{ marginTop: ".5rem" }}>
          {results.map((r) => (
            <div
              key={r.id}
              className="location-chip"
              onClick={() => {
                onSelect(r);
                setQ("");
                setOpen(false);
              }}
            >
              {r.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
