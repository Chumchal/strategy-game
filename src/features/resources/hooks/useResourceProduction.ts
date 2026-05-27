"use client";

import { useEffect, useRef } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { useSettings } from "@/core/contexts/SettingsContext";
import resourceProduction from "@/config/resourceProduction.json";
import type { ResourceKey, Settlement } from "@/core/types/game";
import { getEffectiveMultipliers, getSettlementFoodConsumption } from "@/features/buildings/utils/buildingUtils";

const AUTO_GROW_KEYS = (Object.entries(resourceProduction) as [ResourceKey, { baseRate: number | null; autoGrow: boolean }][])
  .filter(([, cfg]) => cfg.autoGrow && cfg.baseRate !== null)
  .map(([key]) => key);

export function useResourceProduction() {
  const { hasActiveGame, updateResources, gameState } = useGame();
  const { settings } = useSettings();

  const settlementsRef = useRef<Settlement[]>(gameState?.settlements ?? []);
  const gameSpeedRef = useRef(settings.gameSpeed);
  const hasActiveGameRef = useRef(hasActiveGame);
  const accRef = useRef<Partial<Record<ResourceKey, number>>>({});

  useEffect(() => { settlementsRef.current = gameState?.settlements ?? []; }, [gameState?.settlements]);
  useEffect(() => { gameSpeedRef.current = settings.gameSpeed; }, [settings.gameSpeed]);
  useEffect(() => { hasActiveGameRef.current = hasActiveGame; }, [hasActiveGame]);

  useEffect(() => {
    if (!hasActiveGame) return;

    const interval = setInterval(() => {
      if (!hasActiveGameRef.current) return;

      const delta: Partial<Record<ResourceKey, number>> = {};

      for (const key of AUTO_GROW_KEYS) {
        const cfg = resourceProduction[key] as { baseRate: number; autoGrow: boolean };

        // Sum production across all settlements
        let totalRate = 0;
        for (const settlement of settlementsRef.current) {
          const multipliers = getEffectiveMultipliers(settlement);
          totalRate += cfg.baseRate * (multipliers[key] ?? 1);
        }
        totalRate *= gameSpeedRef.current;

        if (key === "jidlo") {
          for (const settlement of settlementsRef.current) {
            totalRate -= getSettlementFoodConsumption(settlement.population) * gameSpeedRef.current;
          }
        }

        const acc = (accRef.current[key] ?? 0) + totalRate;
        const whole = Math.floor(acc);
        accRef.current[key] = acc - whole;

        if (whole !== 0) {
          delta[key] = whole;
        }
      }

      if (Object.keys(delta).length > 0) {
        updateResources(delta);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [hasActiveGame, updateResources]);
}
