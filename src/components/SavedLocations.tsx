import type { LocationItem } from "../types";

interface Props {
  items: LocationItem[];
  onPick: (loc: LocationItem) => void;
  onRemove: (id: string) => void;
}

export default function SavedLocations({ items, onPick, onRemove }: Props) {
  if (!items.length) return null;

  return (
    <div className="card">
      <h3>Saved Locations</h3>
      <div className="location-list">
        {items.map((l) => (
          <div
            key={l.id}
            className="location-chip"
            onClick={() => onPick(l)}
            title="Click to view"
          >
            {l.name}
            <button
              className="button"
              style={{ marginLeft: ".5rem" }}
              onClick={(e) => {
                e.stopPropagation();
                onRemove(l.id);
              }}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
