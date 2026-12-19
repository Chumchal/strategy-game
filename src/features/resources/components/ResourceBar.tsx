"use client";

import type { Resources, ResourceKey, Settlement } from "@/core/types/game";
import resourceProduction from "@/config/resourceProduction.json";
import { getEffectiveMultipliers, getSettlementFoodConsumption } from "@/features/buildings/utils/buildingUtils";
import { getDebtInfluenceDrain } from "@/features/trading";
import { RESOURCE_LABELS } from "@/shared/constants/labels";

const RESOURCE_KEYS: ResourceKey[] = ["jidlo", "drevo", "kamen", "zelezo", "stribro", "zlato", "vliv"];

interface ResourceBarProps {
  resources: Resources;
  settlements: Settlement[];
  gameSpeed: number;
  debt?: number;
}

export function ResourceBar({ resources, settlements, gameSpeed, debt = 0 }: ResourceBarProps) {
  return (
    <div className="flex flex-wrap gap-4 px-6 py-3 bg-roman-dark-lighter border-b border-roman-stone-dark/40">
      {RESOURCE_KEYS.map((key) => {
        const config = resourceProduction[key];
        let rate: number | null = null;
        if (config.autoGrow && config.baseRate !== null) {
          rate = settlements.reduce(
            (sum, s) => sum + config.baseRate! * (getEffectiveMultipliers(s)[key] ?? 1),
            0
          ) * gameSpeed;
          if (key === "jidlo") {
            const totalConsumption = settlements.reduce(
              (sum, s) => sum + getSettlementFoodConsumption(s.population),
              0
            ) * gameSpeed;
            rate -= totalConsumption;
          }
          if (key === "vliv") {
            rate -= getDebtInfluenceDrain(debt) * gameSpeed;
          }
        }

        const rateColor = rate !== null && rate < 0 ? "text-red-500/80" : "text-green-500/80";
        const ratePrefix = rate !== null && rate >= 0 ? "+" : "";

        return (
          <div key={key} className="flex flex-col items-center min-w-[70px]">
            <span className="text-roman-stone text-xs uppercase tracking-wider">{RESOURCE_LABELS[key]}</span>
            <span className="text-roman-gold font-semibold">{Math.floor(resources[key])}</span>
            {rate !== null && (
              <span className={`${rateColor} text-xs`}>{ratePrefix}{rate.toFixed(1)}/s</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
