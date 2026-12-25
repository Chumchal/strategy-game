import buildingsConfig from "@/config/buildings/index";
import { AGE_ORDER } from "@/core/types/game";
import type { Age, PlayerAge, Population, ResourceAmounts } from "@/core/types/game";
import { EMPTY_POPULATION, sumPopulations } from "@/core/utils/population";
import { getResourceEntries } from "@/core/utils/resources";
import type { BuildingCategory, BuildingConfigEntry, BuildingLevelConfig } from "../types";
import { isPlayerAgeReached } from "./requirementUtils";

export const BUILDING_KEYS = Object.keys(buildingsConfig) as string[];

// Výchozí pořadí kategorií v nabídkách staveb
export const CATEGORY_ORDER: BuildingCategory[] = [
  "food",
  "production",
  "housing",
  "public",
  "military",
];

export function getBuildingConfig(key: string): BuildingConfigEntry | null {
  return (buildingsConfig as Record<string, BuildingConfigEntry>)[key] ?? null;
}

export function getBuildingName(key: string): string {
  return getBuildingConfig(key)?.name ?? key;
}

export function getLevelConfig(
  config: BuildingConfigEntry,
  level: number
): BuildingLevelConfig | undefined {
  return config.levels.find((l) => l.level === level);
}

export function getBuildCost(buildingKey: string, level: number): ResourceAmounts {
  const config = getBuildingConfig(buildingKey);
  return (config && getLevelConfig(config, level)?.cost) ?? {};
}

// Demolice vrací polovinu nákladů všech dosažených úrovní
export function getDemolishRefund(buildingKey: string, currentLevel: number): ResourceAmounts {
  const refund: ResourceAmounts = {};
  for (let l = 1; l <= currentLevel; l++) {
    for (const [key, amount] of getResourceEntries(getBuildCost(buildingKey, l))) {
      refund[key] = (refund[key] ?? 0) + Math.floor(amount * 0.5);
    }
  }
  return refund;
}

// Součet populačních bonusů všech dosažených úrovní budovy
export function getTotalPopulationBonus(config: BuildingConfigEntry, level: number): Population {
  return sumPopulations(
    config.levels.filter((l) => l.level <= level).map((l) => l.populationBonus ?? EMPTY_POPULATION)
  );
}

// Vrátí hodnotu pro daný věk, případně pro nejbližší nižší věk uvedený v mapě
export function getValueForAge(map: Partial<Record<Age, number>>, age: Age): number | undefined {
  for (let idx = AGE_ORDER.indexOf(age); idx >= 0; idx--) {
    const value = map[AGE_ORDER[idx]];
    if (value !== undefined) return value;
  }
  return undefined;
}

export function getMaxPerSettlement(config: BuildingConfigEntry, settlementAge: Age): number {
  return getValueForAge(config.maxPerSettlementByAge, settlementAge) ?? 0;
}

export function getMaxBuildingLevel(
  config: BuildingConfigEntry,
  settlementAge: Age,
  playerAge?: PlayerAge
): number {
  if (AGE_ORDER.indexOf(settlementAge) < AGE_ORDER.indexOf(config.minAge)) return 0;
  if (!isPlayerAgeReached(config.minPlayerAge, playerAge)) return 0;

  const maxLevel = getValueForAge(config.maxLevelByAge, settlementAge) ?? config.levels.length;
  return Math.min(maxLevel, config.levels.length);
}
