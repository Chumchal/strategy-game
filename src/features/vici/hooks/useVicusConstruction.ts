"use client";

import { useGame } from "@/core/contexts/GameContext";
import { useGameTick } from "@/core/hooks/useGameTick";

// Herní smyčka vici: každou sekundu dokončí ty, kterým uplynula doba stavby
export function useVicusConstruction() {
  const { completeVici } = useGame();

  useGameTick((state) => {
    const isBuilding = state.settlements.some((s) => s.vici?.some((v) => v.construction));
    if (isBuilding) completeVici(Date.now());
  });
}
