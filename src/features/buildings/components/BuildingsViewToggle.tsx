"use client";

type ViewMode = "cards" | "grid";

interface BuildingsViewToggleProps {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
}

export function BuildingsViewToggle({ value, onChange }: BuildingsViewToggleProps) {
  return (
    <div className="flex items-center gap-1">
      {(["cards", "grid"] as const).map((mode) => (
        <button
          key={mode}
          onClick={() => onChange(mode)}
          className={`text-xs px-2 py-0.5 border transition-colors ${
            value === mode
              ? "border-roman-gold/40 text-roman-stone/80"
              : "border-roman-stone-dark/30 text-roman-stone/35 hover:text-roman-stone/60"
          }`}
        >
          {mode === "cards" ? "Karty" : "Mřížka"}
        </button>
      ))}
    </div>
  );
}
