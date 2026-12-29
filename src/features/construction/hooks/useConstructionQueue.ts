"use client";

import { useGame } from "@/core/contexts/GameContext";
import { useGameTick } from "@/core/hooks/useGameTick";
import { isConstructionDone } from "@/features/construction/utils/constructionUtils";

const CHECK_INTERVAL_MS = 500;

// Herní smyčka výstavby: dokončí stavby, kterým uplynula doba
export function useConstructionQueue() {
  const { completeConstruction } = useGame();

  useGameTick((state) => {
    for (const c of state.constructions) {
      if (isConstructionDone(c)) completeConstruction(c.id);
    }
  }, CHECK_INTERVAL_MS);
}
