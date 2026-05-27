"use client";

import { useGame } from "@/core/contexts/GameContext";
import { nextAge, AGE_ORDER } from "@/core/types/game";
import { checkSettlementAgeRequirements } from "@/features/age/utils/ageUtils";
import type { ConditionDetail } from "@/features/age/utils/ageUtils";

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

export function SettlementAgePanel() {
  const { gameState, selectedSettlement, canUpgradeSettlement, upgradeSettlementAge } = useGame();

  if (!gameState || !selectedSettlement) return null;

  const settlementNextAge = nextAge(selectedSettlement.age);
  if (!settlementNextAge) return null;

  // Pro hlavní sídlo kontrolujeme globální věk hráče, pro podsídla věk přímého rodiče.
  let parentAheadOfSettlement: boolean;
  if (selectedSettlement.parentId === null) {
    parentAheadOfSettlement = AGE_ORDER.indexOf(gameState.age) > AGE_ORDER.indexOf(selectedSettlement.age);
  } else {
    const parent = gameState.settlements.find((s) => s.id === selectedSettlement.parentId);
    parentAheadOfSettlement = !!parent && AGE_ORDER.indexOf(parent.age) >= AGE_ORDER.indexOf(selectedSettlement.age) + 2;
  }

  if (!parentAheadOfSettlement) return null;

  const { details } = checkSettlementAgeRequirements(settlementNextAge, selectedSettlement, gameState.resources);
  const canUpgrade = canUpgradeSettlement(selectedSettlement.id);

  return (
    <div className="bg-roman-dark/40 border border-roman-gold/10 rounded-lg p-3 flex flex-col gap-2">
      <p className="text-roman-stone text-xs uppercase tracking-wider">
        Věk sídla: <span className="text-roman-gold">{selectedSettlement.age}</span> → <span className="text-roman-gold/70">{settlementNextAge}</span>
      </p>
      <div className="flex flex-col gap-1">
        {details.map((d, i) => <ConditionRow key={i} detail={d} />)}
      </div>
      <button
        onClick={() => upgradeSettlementAge(selectedSettlement.id)}
        disabled={!canUpgrade}
        className={`w-full py-1.5 px-3 rounded text-xs font-semibold transition-colors mt-1 ${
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
