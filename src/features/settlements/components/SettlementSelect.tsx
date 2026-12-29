import type { Settlement } from "@/core/types/game";
import { SELECT_CLASSES } from "@/shared/ui/buttonClasses";

interface SettlementSelectProps {
  label: string;
  settlements: Settlement[];
  value: string;
  onChange: (settlementId: string) => void;
}

// Výběr sídla ze seznamu
export function SettlementSelect({ label, settlements, value, onChange }: SettlementSelectProps) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={SELECT_CLASSES}
    >
      {settlements.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name} ({s.age})
        </option>
      ))}
    </select>
  );
}
