"use client";

import { useEffect, useRef } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { useSettings } from "@/core/contexts/SettingsContext";
import type { ResourceKey, Settlement } from "@/core/types/game";
import { getSettlementOperatingCosts } from "../utils/operatingCostsUtils";

export function useOperatingCosts() {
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

      // Sečti provozní náklady přes všechna sídla (konfigurační hodnoty jsou za minutu)
      const totalCosts: Partial<Record<ResourceKey, number>> = {};
      for (const settlement of settlementsRef.current) {
        const costs = getSettlementOperatingCosts(settlement);
        for (const [key, value] of Object.entries(costs) as [ResourceKey, number][]) {
          totalCosts[key] = (totalCosts[key] ?? 0) + value;
        }
      }

      const delta: Partial<Record<ResourceKey, number>> = {};

      for (const [key, costPerMin] of Object.entries(totalCosts) as [ResourceKey, number][]) {
        // za minutu → za sekundu, násobeno rychlostí hry
        const rate = (costPerMin / 60) * gameSpeedRef.current;
        const acc = (accRef.current[key] ?? 0) + rate;
        const whole = Math.floor(acc);
        accRef.current[key] = acc - whole;

        if (whole !== 0) {
          delta[key] = -whole; // náklady snižují suroviny
        }
      }

      if (Object.keys(delta).length > 0) {
        updateResources(delta);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [hasActiveGame, updateResources]);
}
