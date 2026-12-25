"use client";

import { useGame } from "@/core/contexts/GameContext";
import { useGameTick } from "@/core/hooks/useGameTick";

// Herní smyčka cest: každou sekundu dokončí cesty, kterým uplynula doba stavby
export function useRoadConstruction() {
  const { completeRoads } = useGame();

  useGameTick((state) => {
    if (state.map?.roads.some((road) => road.construction)) completeRoads(Date.now());
  });
}
