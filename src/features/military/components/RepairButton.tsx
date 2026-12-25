"use client";

import { Hammer } from "lucide-react";
import { useGame } from "@/core/contexts/GameContext";
import type { SettlementBuilding } from "@/core/types/game";
import { getConstructionRemaining } from "@/features/construction/utils/constructionUtils";
import { formatResourceAmounts } from "@/shared/utils/format";
import { useRerenderInterval } from "@/core/hooks/useRerenderInterval";
import { getRepairBlocker, getRepairConstruction } from "../utils/repairUtils";
import { getRepairCost } from "../utils/threatUtils";
import { formatCountdown } from "../utils/formatUtils";

interface RepairButtonProps {
  settlementId: string;
  building: SettlementBuilding;
  // Velké tlačítko v dialogu buňky, nebo malá ikona na kartě budovy
  size?: "large" | "small";
}

// Oprava budovy poškozené při útoku; během opravy ukazuje zbývající čas
export function RepairButton({ settlementId, building, size = "small" }: RepairButtonProps) {
  const { gameState, repairBuilding } = useGame();
  useRerenderInterval(1000);
  const settlement = gameState?.settlements.find((s) => s.id === settlementId);
  if (!gameState || !settlement || !building.damaged) return null;

  const repair = getRepairConstruction(gameState.constructions, building.id);
  const cost = formatResourceAmounts(getRepairCost(building.buildingKey, building.level));
  const blocker = getRepairBlocker(gameState, settlement, building);
  const title = repair
    ? `Opravuje se, zbývá ${formatCountdown(getConstructionRemaining(repair))}`
    : `Opravit poškozenou budovu (${cost})${blocker ? ` – ${blocker}` : ""}`;
  const icon = (
    <Hammer size={size === "large" ? 24 : 16} className={repair ? "animate-pulse" : ""} />
  );

  if (size === "large") {
    return (
      <button
        onClick={() => repairBuilding(settlementId, building.id)}
        disabled={blocker !== null}
        title={title}
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded border border-red-700/60 bg-red-950/30 text-red-300 transition-colors hover:bg-red-950/50 disabled:cursor-not-allowed ${repair ? "" : "disabled:opacity-40"}`}
      >
        {icon}
      </button>
    );
  }

  return (
    <button
      onClick={() => repairBuilding(settlementId, building.id)}
      disabled={blocker !== null}
      title={title}
      className={`text-red-400/90 transition-colors hover:text-red-300 disabled:cursor-not-allowed ${repair ? "" : "disabled:opacity-40"}`}
    >
      {icon}
    </button>
  );
}
