import type { Settlement } from "@/core/types/game";
import { OptionToggle } from "@/shared/ui/OptionToggle";
import { getHomeLegate, getLegateAttackBonus } from "../utils/legateBonusUtils";

interface LegateLeadToggleProps {
  settlement: Settlement;
  checked: boolean;
  onChange: (led: boolean) => void;
}

// Volba, že oddíl povede legát; nabízí se jen tam, kde legát působí
export function LegateLeadToggle({ settlement, checked, onChange }: LegateLeadToggleProps) {
  const legate = getHomeLegate(settlement);
  if (!legate) return null;
  const bonus = Math.round(getLegateAttackBonus(legate).strength * 100);
  return (
    <OptionToggle
      label={`Povede legát ${legate.name} (síla +${bonus} %)`}
      title="Do návratu oddílu legát v sídle nepůsobí. Při porážce může být zraněn, při drtivé i padnout."
      checked={checked}
      onChange={onChange}
    />
  );
}
