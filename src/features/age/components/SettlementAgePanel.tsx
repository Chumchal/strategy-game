"use client";

import { useGame } from "@/core/contexts/GameContext";
import { nextAge } from "@/core/types/game";
import {
  checkSettlementAgeRequirements,
  isSettlementAdvanceAllowed,
} from "../utils/settlementAgeUtils";
import { ConditionList } from "./ConditionRow";

export function SettlementAgePanel() {
  const { gameState, selectedSettlement, canUpgradeSettlement, upgradeSettlementAge } = useGame();

  if (!gameState || !selectedSettlement) return null;

  const settlementNextAge = nextAge(selectedSettlement.age);
  if (!settlementNextAge) return null;

  if (!isSettlementAdvanceAllowed(selectedSettlement, gameState.age, gameState.settlements)) {
    return null;
  }

  const { details } = checkSettlementAgeRequirements(
    settlementNextAge,
    selectedSettlement,
    gameState.resources
  );
  const canUpgrade = canUpgradeSettlement(selectedSettlement.id);

  return (
    <div className="bg-roman-dark/40 border-roman-gold/10 flex flex-col gap-2 rounded-lg border p-3">
      <p className="text-roman-stone text-xs tracking-wider uppercase">
        Věk sídla: <span className="text-roman-gold">{selectedSettlement.age}</span> →{" "}
        <span className="text-roman-gold/70">{settlementNextAge}</span>
      </p>
      <div className="flex flex-col gap-1">
        <ConditionList details={details} />
      </div>
      <button
        onClick={() => upgradeSettlementAge(selectedSettlement.id)}
        disabled={!canUpgrade}
        className={`mt-1 w-full rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
          canUpgrade
            ? "bg-roman-stone/70 text-roman-dark hover:bg-roman-stone/50 cursor-pointer"
            : "bg-roman-stone/20 text-roman-stone/40 cursor-not-allowed"
        }`}
      >
        Povýšit sídlo na {settlementNextAge}
      </button>
    </div>
  );
}
