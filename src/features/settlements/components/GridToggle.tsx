"use client";

export type GridView = "main" | "city";

interface GridToggleProps {
  value: GridView;
  onChange: (v: GridView) => void;
}

export function GridToggle({ value, onChange }: GridToggleProps) {
  return (
    <div className="flex items-center gap-1">
      {(["main", "city"] as const).map((v) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={`text-xs px-2 py-0.5 border transition-colors ${
            value === v
              ? "border-roman-gold/40 text-roman-stone/80"
              : "border-roman-stone-dark/30 text-roman-stone/35 hover:text-roman-stone/60"
          }`}
        >
          {v === "main" ? "Sídlo" : "Centrum"}
        </button>
      ))}
    </div>
  );
}
