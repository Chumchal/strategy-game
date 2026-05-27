"use client";

import { useGame } from "@/core/contexts/GameContext";
import { nextAge } from "@/core/types/game";
import { checkPlayerAgeRequirements } from "@/features/age/utils/ageUtils";
import type { ConditionDetail } from "@/features/age/utils/ageUtils";
import { getQuestsForAge } from "@/features/quests/utils/questUtils";

const RESOURCE_LABELS: Record<string, string> = {
  jidlo: "Jídlo", drevo: "Dřevo", kamen: "Kámen",
  zelezo: "Železo", stribro: "Stříbro", zlato: "Zlato", vliv: "Vliv",
};

function formatLabel(label: string): string {
  if (label.startsWith("Surovina: ")) return RESOURCE_LABELS[label.replace("Surovina: ", "")] ?? label.replace("Surovina: ", "");
  return label;
}

function ConditionRow({ detail }: { detail: ConditionDetail }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className={detail.met ? "text-green-400" : "text-roman-stone/50"}>{detail.met ? "✓" : "✗"}</span>
      <span className="text-roman-stone/70 flex-1 truncate">{formatLabel(detail.label)}</span>
      <span className={detail.met ? "text-green-400" : "text-roman-stone/60"}>
        {Math.floor(detail.current)}/{detail.required}
      </span>
    </div>
  );
}

export function PlayerAgePanel() {
  const { gameState, canUpgradePlayerAge, upgradePlayerAge } = useGame();
  if (!gameState) return null;

  const playerNextAge = nextAge(gameState.age);
  if (!playerNextAge) {
    return (
      <div className="border-t border-roman-stone-dark/40 p-3">
        <p className="text-roman-gold text-xs font-semibold">Nejvyšší věk: {gameState.age}</p>
      </div>
    );
  }

  const { details } = checkPlayerAgeRequirements(playerNextAge, gameState);

  const ageQuests = getQuestsForAge(gameState.age);
  const completedQuestCount = ageQuests.filter((q) => {
    const progress = gameState.quests?.find((p) => p.questId === q.id);
    return progress?.status === "completed";
  }).length;
  const totalQuestCount = ageQuests.length;
  const allQuestsDone = completedQuestCount === totalQuestCount;

  return (
    <div className="border-t border-roman-stone-dark/40 p-3 flex flex-col gap-2">
      <p className="text-roman-stone text-xs uppercase tracking-wider">
        Věk hráče: <span className="text-roman-gold">{gameState.age}</span> → <span className="text-roman-gold/70">{playerNextAge}</span>
      </p>
      <div className="flex flex-col gap-1">
        {details.map((d, i) => <ConditionRow key={i} detail={d} />)}
        <div className="flex items-center gap-2 text-xs">
          <span className={allQuestsDone ? "text-green-400" : "text-roman-stone/50"}>{allQuestsDone ? "✓" : "✗"}</span>
          <span className="text-roman-stone/70 flex-1">Úkoly epochy splněny</span>
          <span className={allQuestsDone ? "text-green-400" : "text-roman-stone/60"}>
            {completedQuestCount}/{totalQuestCount}
          </span>
        </div>
      </div>
      <button
        onClick={upgradePlayerAge}
        disabled={!canUpgradePlayerAge}
        className={`w-full py-1.5 px-3 rounded text-xs font-semibold transition-colors mt-1 ${
          canUpgradePlayerAge
            ? "bg-roman-gold text-roman-dark hover:bg-roman-gold/80 cursor-pointer"
            : "bg-roman-stone/20 text-roman-stone/40 cursor-not-allowed"
        }`}
      >
        Postoupit na {playerNextAge}
      </button>
    </div>
  );
}
