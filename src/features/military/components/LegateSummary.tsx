"use client";

import { useState } from "react";
import type { GameState, Settlement } from "@/core/types/game";
import { SECONDARY_BUTTON } from "@/shared/ui/buttonClasses";
import { getLegateDefenseBonus, getLegateRank } from "../utils/legateBonusUtils";
import { describeLegate } from "../utils/legateUtils";
import { CuriaDialog } from "./CuriaDialog";

// Řádek přehledu vojska s legátem přiděleným k sídlu
export function LegateSummary({
  settlement,
  gameState,
}: {
  settlement: Settlement;
  gameState: GameState;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { legate } = settlement.military;
  if (!legate) return null;
  const bonus = Math.round(getLegateDefenseBonus(settlement).strength * 100);

  return (
    <div className="border-roman-stone-dark/40 flex items-center justify-between gap-2 rounded border p-2">
      <div className="flex min-w-0 flex-col text-xs">
        <span className="text-roman-stone">
          {getLegateRank(legate).label} {legate.name}
        </span>
        <span className="text-roman-stone/70">
          {describeLegate(gameState)}
          {bonus > 0 && `, obrana +${bonus} %`}
        </span>
      </div>
      <button onClick={() => setIsOpen(true)} className={`${SECONDARY_BUTTON} shrink-0`}>
        Spravovat
      </button>
      {isOpen && <CuriaDialog settlementId={settlement.id} onClose={() => setIsOpen(false)} />}
    </div>
  );
}
