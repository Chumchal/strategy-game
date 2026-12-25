"use client";

import { UNITS } from "@/config/military";
import { UNIT_KEYS } from "@/core/types/game";
import type { Army } from "@/core/types/game";

// Barevné ladění posuvníků: modré pro posádky, zlaté pro výpravy, červené pro útok
const TONES = {
  sky: { input: "accent-sky-400", value: "text-sky-300" },
  gold: { input: "accent-roman-gold", value: "text-roman-gold" },
  red: { input: "accent-red-400", value: "text-red-300" },
};

interface UnitSlidersProps {
  available: Army;
  units: Army;
  onChange: (units: Partial<Army>) => void;
  tone?: keyof typeof TONES;
}

// Posuvníky počtu jednotek oddílu
export function UnitSliders({ available, units, onChange, tone = "sky" }: UnitSlidersProps) {
  const offered = UNIT_KEYS.filter((unit) => available[unit] > 0);
  const colors = TONES[tone];
  if (offered.length === 0) {
    return <p className="text-roman-stone/50 text-xs">Doma nejsou žádné volné jednotky.</p>;
  }
  return (
    <>
      {offered.map((unit) => (
        <label key={unit} className="flex items-center gap-2 text-xs">
          <span className="text-roman-stone/70 w-28 shrink-0">{UNITS[unit].label}</span>
          <input
            type="range"
            min={0}
            max={available[unit]}
            value={units[unit]}
            onChange={(e) => onChange({ ...units, [unit]: Number(e.target.value) })}
            className={`bg-roman-stone-dark h-1.5 flex-1 cursor-pointer appearance-none rounded ${colors.input}`}
          />
          <span className={`w-12 text-right ${colors.value}`}>
            {units[unit]}/{available[unit]}
          </span>
        </label>
      ))}
    </>
  );
}
