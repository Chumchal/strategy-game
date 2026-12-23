import { PRODUCTION_EFFECT } from "@/config/satisfaction";
import type { Population, SettlementBuilding } from "@/core/types/game";
import { countPeople, POPULATION_CLASSES } from "@/core/utils/population";
import { getBuildingConfig, getTotalPopulationBonus } from "@/features/buildings/utils/configUtils";
import { getEffectiveBuildingWorkers } from "@/features/buildings/utils/workerUtils";

// Vliv spokojenosti na produkci, např. -0.15 = o 15 % méně
export function getSatisfactionEffect(satisfaction: number): number {
  const upperIdx = PRODUCTION_EFFECT.findIndex((point) => satisfaction <= point.satisfaction);
  if (upperIdx === -1) return PRODUCTION_EFFECT[PRODUCTION_EFFECT.length - 1].effect;
  if (upperIdx === 0) return PRODUCTION_EFFECT[0].effect;

  const lower = PRODUCTION_EFFECT[upperIdx - 1];
  const upper = PRODUCTION_EFFECT[upperIdx];
  const ratio = (satisfaction - lower.satisfaction) / (upper.satisfaction - lower.satisfaction);
  return lower.effect + ratio * (upper.effect - lower.effect);
}

/**
 * Určí, jak bonus budovy mění spokojenost lidí, kteří v ní pracují; u obydlí bez pracovníků těch, kteří v ní bydlí.
 * @param {SettlementBuilding} building - Postavená budova.
 * @param {Population} satisfaction - Spokojenost jednotlivých tříd v sídle.
 * @returns {number} - Poměrná změna bonusu, např. 0.1 = o 10 % více; 0 u budov bez lidí.
 */
export function getBuildingSatisfactionEffect(
  { buildingKey, level }: SettlementBuilding,
  satisfaction: Population
): number {
  const config = getBuildingConfig(buildingKey);
  if (!config) return 0;

  const workers = getEffectiveBuildingWorkers(config, level);
  const people = countPeople(workers) > 0 ? workers : getTotalPopulationBonus(config, level);
  const total = countPeople(people);
  if (total === 0) return 0;

  return POPULATION_CLASSES.reduce(
    (sum, cls) => sum + (people[cls] / total) * getSatisfactionEffect(satisfaction[cls]),
    0
  );
}
