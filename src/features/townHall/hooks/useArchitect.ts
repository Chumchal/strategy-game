"use client";

import { useGame } from "@/core/contexts/GameContext";
import { useGameTick } from "@/core/hooks/useGameTick";

// Herní smyčka architekta: cesta mezi sídly a přestavba podle vzoru
export function useArchitect() {
  const { updateArchitect } = useGame();

  useGameTick((state, gameSpeed) => {
    if (state.architect) updateArchitect(gameSpeed);
  });
}
