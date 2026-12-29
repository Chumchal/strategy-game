import gameDefaults from "@/config/gameDefaults.json";
import { MOBILIZATION } from "@/config/military";
import type { Population, ProductionMultipliers, Settlement } from "@/core/types/game";
import { getAdjacencyBonus } from "@/features/grids/utils/adjacencyUtils";
import { getMobilizationPenaltyFactor } from "@/features/military/utils/legateBonusUtils";
import { getBuildingSatisfactionEffect } from "@/features/satisfaction/utils/satisfactionEffects";
import { getCityProductionBonus } from "@/features/townHall/utils/cityBonusUtils";
import { getViciBonus } from "@/features/vici/utils/vicusBonusUtils";
import { getBuildingConfig, getLevelConfig } from "./configUtils";

// Násobič produkce sídla podle mobilizace plebejců (0.6 = −40 %)
export function getMobilizationFactor(settlement: Settlement): number {
  const share = settlement.military.mobilization ?? 0;
  const penalty = MOBILIZATION.productionPenaltyRatio * getMobilizationPenaltyFactor(settlement);
  return Math.max(0, 1 - share * penalty);
}

// Výsledky podle objektu sídla; stav se nemění na místě, změněné sídlo je vždy nový objekt
const multipliersCache = new WeakMap<Settlement, Readonly<ProductionMultipliers>>();

// Základ sídla plus bonusy budov upravené sousedstvím a spokojeností lidí, snížené mobilizací
// a zvýšené přínosem vici; nakonec zaměření města a účinky událostí
export function getEffectiveMultipliers(settlement: Settlement): Readonly<ProductionMultipliers> {
  const cached = multipliersCache.get(settlement);
  if (cached) return cached;
  const multipliers = computeEffectiveMultipliers(settlement);
  multipliersCache.set(settlement, multipliers);
  return multipliers;
}

function computeEffectiveMultipliers(settlement: Settlement): ProductionMultipliers {
  const result = { ...settlement.productionMultipliers };
  for (const building of settlement.buildings) {
    if (building.paused || building.damaged) continue;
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
  const mobilization = getMobilizationFactor(settlement);
  for (const key of Object.keys(result) as (keyof ProductionMultipliers)[]) {
    result[key] =
      (result[key] ?? 1) *
      mobilization *
      (1 + getViciBonus(settlement, key)) *
      (1 + getCityProductionBonus(settlement, key));
  }
  return result;
}

export function getSettlementFoodConsumption(population: Population): number {
  const { otrok, plebejec, patricij } = gameDefaults.foodConsumption;
  return (
    population.otroci * otrok + population.plebejci * plebejec + population.patricijove * patricij
  );
}
