"use client";

import { useEffect, useRef } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { useSettings } from "@/core/contexts/SettingsContext";
import resourceProduction from "@/config/resourceProduction.json";
import type { ResourceKey, Resources, Settlement } from "@/core/types/game";
import { getEffectiveMultipliers, getSettlementFoodConsumption } from "@/features/buildings/utils/buildingUtils";
import { TRADING_CONFIG, BASIC_TRADE_KEYS } from "@/features/trading/config/tradingConfig";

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
  const resourcesRef = useRef<Resources | null>(gameState?.resources ?? null);
  const tradeAgreementsRef = useRef<Partial<Record<ResourceKey, number>>>(gameState?.tradeAgreements ?? {});

  useEffect(() => { settlementsRef.current = gameState?.settlements ?? []; }, [gameState?.settlements]);
  useEffect(() => { gameSpeedRef.current = settings.gameSpeed; }, [settings.gameSpeed]);
  useEffect(() => { hasActiveGameRef.current = hasActiveGame; }, [hasActiveGame]);
  useEffect(() => { resourcesRef.current = gameState?.resources ?? null; }, [gameState?.resources]);
  useEffect(() => { tradeAgreementsRef.current = gameState?.tradeAgreements ?? {}; }, [gameState?.tradeAgreements]);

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

      // Auto-trade dohody
      const resources = resourcesRef.current;
      if (resources) {
        for (const [resource, rate] of Object.entries(tradeAgreementsRef.current)) {
          if (!rate) continue;
          const key = resource as ResourceKey;
          if (!(BASIC_TRADE_KEYS as readonly string[]).includes(key)) continue;
          const tradeRate = TRADING_CONFIG.basicTrades[key as keyof typeof TRADING_CONFIG.basicTrades];
          if (!tradeRate) continue;
          const scaledRate = rate * gameSpeedRef.current;

          if (scaledRate < 0) {
            // Prodej: odebrat surovinu, přidat stříbro
            const available = Math.max(0, (resources[key] ?? 0) + (delta[key] ?? 0));
            const toSell = Math.min(Math.abs(scaledRate), available);
            if (toSell > 0) {
              delta[key] = (delta[key] ?? 0) - toSell;
              delta.stribro = (delta.stribro ?? 0) + toSell / tradeRate.sell;
            }
          } else if (scaledRate > 0) {
            // Nákup: odebrat stříbro, přidat surovinu
            const silverCost = scaledRate / tradeRate.buy;
            const silverAvail = Math.max(0, (resources.stribro ?? 0) + (delta.stribro ?? 0));
            const actualSilver = Math.min(silverCost, silverAvail);
            const actualResource = actualSilver * tradeRate.buy;
            if (actualResource > 0) {
              delta[key] = (delta[key] ?? 0) + actualResource;
              delta.stribro = (delta.stribro ?? 0) - actualSilver;
            }
          }
        }
      }

      if (Object.keys(delta).length > 0) {
        updateResources(delta);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [hasActiveGame, updateResources]);
}
