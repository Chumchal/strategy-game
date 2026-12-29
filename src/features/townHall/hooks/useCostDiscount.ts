"use client";

import { useGame } from "@/core/contexts/GameContext";
import { getBuildDiscounts } from "../utils/buildModifierUtils";

// Sleva z ceny staveb, které hráč zadává ve vybraném sídle
export function useCostDiscount(): number {
  const { gameState, selectedSettlement } = useGame();
  return gameState && selectedSettlement
    ? getBuildDiscounts(gameState, selectedSettlement).cost
    : 0;
}
