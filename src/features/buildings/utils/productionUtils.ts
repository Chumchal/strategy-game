import gameDefaults from "@/config/gameDefaults.json";
import type { Population, ProductionMultipliers, Settlement } from "@/core/types/game";
import { getAdjacencyBonus } from "@/features/grids/utils/adjacencyUtils";
import { getBuildingSatisfactionEffect } from "@/features/satisfaction/utils/satisfactionEffects";
import { getBuildingConfig, getLevelConfig } from "./configUtils";

// Základ sídla plus bonusy budov upravené sousedstvím a spokojeností lidí
export function getEffectiveMultipliers(settlement: Settlement): ProductionMultipliers {
  const result = { ...settlement.productionMultipliers };
  for (const building of settlement.buildings) {
    if (building.paused) continue;
    const config = getBuildingConfig(building.buildingKey);
    if (!config) continue;
    const levelConfig = getLevelConfig(config, building.level);
    if (!levelConfig) continue;
    const bonus = levelConfig.multiplierBonus;
    const factor =
      (1 + getAdjacencyBonus(settlement, building)) *
      (1 + getBuildingSatisfactionEffect(building, settlement.satisfaction));
    for (const resource of config.affects) {
      const value = typeof bonus === "number" ? bonus : (bonus[resource] ?? 0);
      result[resource] = (result[resource] ?? 1) + value * factor;
    }
  }
  return result;
}

export function getSettlementFoodConsumption(population: Population): number {
  const { otrok, plebejec, patricij } = gameDefaults.foodConsumption;
  return (
    population.otroci * otrok + population.plebejci * plebejec + population.patricijove * patricij
  );
}
