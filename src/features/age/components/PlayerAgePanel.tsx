"use client";

import { useGame } from "@/core/contexts/GameContext";
import { playerNextAge } from "@/core/types/game";
import { getQuestsByStatus, getQuestsForAge } from "@/features/quests/utils/questUtils";
import { checkPlayerAgeRequirements } from "../utils/playerAgeUtils";
import { ConditionList, ConditionRow } from "./ConditionRow";

export function PlayerAgePanel() {
  const { gameState, canUpgradePlayerAge, upgradePlayerAge } = useGame();
  if (!gameState) return null;

  const nextPlayerAge = playerNextAge(gameState.age);
  if (!nextPlayerAge) {
    return (
      <div className="border-roman-stone-dark/40 border-t p-3">
        <p className="text-roman-gold text-xs font-semibold">Nejvyšší věk: {gameState.age}</p>
      </div>
    );
  }

  const { details } = checkPlayerAgeRequirements(nextPlayerAge, gameState);

  const completedCount = getQuestsByStatus(gameState, "completed").length;
  const questCount = getQuestsForAge(gameState.age).length;

  return (
    <div className="border-roman-stone-dark/40 flex flex-col gap-2 border-t p-3">
      <p className="text-roman-stone text-xs tracking-wider uppercase">
        Věk hráče: <span className="text-roman-gold">{gameState.age}</span> →{" "}
        <span className="text-roman-gold/70">{nextPlayerAge}</span>
      </p>
      <div className="flex flex-col gap-1">
        <ConditionList details={details} />
        <ConditionRow
          detail={{
            label: "Úkoly epochy splněny",
            current: completedCount,
            required: questCount,
            met: completedCount === questCount,
          }}
        />
      </div>
      <button
        onClick={upgradePlayerAge}
        disabled={!canUpgradePlayerAge}
        className={`mt-1 w-full rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
          canUpgradePlayerAge
            ? "bg-roman-gold text-roman-dark hover:bg-roman-gold/80 cursor-pointer"
            : "bg-roman-stone/20 text-roman-stone/40 cursor-not-allowed"
        }`}
      >
        Postoupit na {nextPlayerAge}
      </button>
    </div>
  );
}
