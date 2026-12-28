"use client";

import { useGame } from "@/core/contexts/GameContext";
import { useGameTick } from "@/core/hooks/useGameTick";

// Herní smyčka průzkumu: každou sekundu ověří, zda se zvědové vrátili
export function useExploration() {
  const { completeExploration } = useGame();

  useGameTick((state) => {
    if (state.exploration?.party) completeExploration(Date.now());
  });
}
