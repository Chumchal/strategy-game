"use client";

import { useGame } from "@/core/contexts/GameContext";
import { useGameTick } from "@/core/hooks/useGameTick";
import { useWholeAmounts } from "@/core/hooks/useWholeAmounts";
import type { ResourceAmounts } from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { getTotalOperatingCosts } from "../utils/operatingCostsUtils";

// Herní smyčka provozních nákladů budov
export function useOperatingCosts() {
  const { updateResources } = useGame();
  const takeWhole = useWholeAmounts();

  useGameTick(({ settlements, architect }, gameSpeed) => {
    const delta: ResourceAmounts = {};
    const costs = getTotalOperatingCosts(settlements, architect);
    for (const [key, costPerMinute] of getResourceEntries(costs)) {
      // Konfigurační hodnoty jsou za minutu, smyčka běží po sekundách
      const whole = takeWhole(key, (costPerMinute / 60) * gameSpeed);
      if (whole !== 0) delta[key] = -whole;
    }
    if (Object.keys(delta).length > 0) updateResources(delta);
  });
}
