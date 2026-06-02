import buildingsConfig from "@/config/buildings/index";
import gameDefaults from "@/config/gameDefaults.json";
import type { Settlement, ProductionMultipliers, ResourceKey, Resources, Population, Age, SettlementBuilding, Construction, PlayerAge } from "@/core/types/game";
import { AGE_ORDER, PLAYER_AGE_ORDER } from "@/core/types/game";
import type { SettlementBuildingRequirement } from "@/config/buildings/types";

export type BuildingCategory = "food" | "production" | "housing" | "public";

export type BuildingRequires = (string | string[])[];

export type WorkerRequirement = {
  otroci: number;
  plebejci: number;
  patricijove: number;
};

export type BuildingLevelConfig = {
  level: number;
  multiplierBonus: number | Partial<Record<ResourceKey, number>>;
  cost: Partial<Record<ResourceKey, number>>;
  operatingCost?: Partial<Record<ResourceKey, number>>;
  populationBonus?: WorkerRequirement;
  workers?: WorkerRequirement;
  requires?: BuildingRequires;
  settlementRequires?: SettlementBuildingRequirement[];
  minPlayerAge?: PlayerAge;
};

export type BuildingConfigEntry = {
  name: string;
  description: string;
  maxPerSettlementByAge: Partial<Record<Age, number>>;
  affects: ResourceKey[];
  workers: WorkerRequirement;
  populationBonus?: WorkerRequirement;
  minAge: Age;
  maxLevelByAge: Partial<Record<Age, number>>;
  levels: BuildingLevelConfig[];
  category: BuildingCategory;
  requires?: BuildingRequires;
  settlementRequires?: SettlementBuildingRequirement[];
  operatingCost?: Partial<Record<ResourceKey, number>>;
  buildTimeMultiplier?: number;
  allowedGrids?: ("main" | "city")[];
  minPlayerAge?: PlayerAge;
};

export const BUILDING_KEYS = Object.keys(buildingsConfig) as string[];

export function getBuildingConfig(key: string): BuildingConfigEntry | null {
  return (buildingsConfig as Record<string, BuildingConfigEntry>)[key] ?? null;
}

export function getDemolishRefund(buildingKey: string, currentLevel: number): Partial<Record<ResourceKey, number>> {
  const refund: Partial<Record<ResourceKey, number>> = {};
  for (let l = 1; l <= currentLevel; l++) {
    const cost = getBuildCost(buildingKey, l);
    for (const [key, amount] of Object.entries(cost) as [ResourceKey, number][]) {
      refund[key] = (refund[key] ?? 0) + Math.floor(amount * 0.5);
    }
  }
  return refund;
}

export function getEffectiveMultipliers(settlement: Settlement): ProductionMultipliers {
  const result = { ...settlement.productionMultipliers };
  for (const building of settlement.buildings) {
    if (building.paused) continue;
    const config = getBuildingConfig(building.buildingKey);
    if (!config) continue;
    const levelConfig = config.levels.find((l) => l.level === building.level);
    if (!levelConfig) continue;
    const bonus = levelConfig.multiplierBonus;
    for (const resource of config.affects) {
      const value = typeof bonus === "number" ? bonus : (bonus[resource] ?? 0);
      result[resource] = (result[resource] ?? 1) + value;
    }
  }
  return result;
}

export function getBuildCost(buildingKey: string, level: number): Partial<Record<ResourceKey, number>> {
  const config = getBuildingConfig(buildingKey);
  if (!config) return {};
  const levelConfig = config.levels.find((l) => l.level === level);
  return (levelConfig?.cost as Partial<Record<ResourceKey, number>>) ?? {};
}

export function getSettlementFoodConsumption(population: Population): number {
  const { otrok, plebejec, patricij } = gameDefaults.foodConsumption;
  return population.otroci * otrok
       + population.plebejci * plebejec
       + population.patricijove * patricij;
}

export function getEffectiveBuildingWorkers(config: BuildingConfigEntry, level: number): WorkerRequirement {
  // Find the highest level ≤ level with workers defined
  const levelsDesc = [...config.levels].sort((a, b) => b.level - a.level);
  for (const lvl of levelsDesc) {
    if (lvl.level <= level && lvl.workers) return lvl.workers;
  }
  return config.workers;
}

export function getSettlementEmployedWorkers(settlement: Settlement): WorkerRequirement {
  const result = { otroci: 0, plebejci: 0, patricijove: 0 };
  for (const building of settlement.buildings) {
    if (building.paused) continue;
    const config = getBuildingConfig(building.buildingKey);
    if (!config) continue;
    const w = getEffectiveBuildingWorkers(config, building.level);
    result.otroci += w.otroci;
    result.plebejci += w.plebejci;
    result.patricijove += w.patricijove;
  }
  return result;
}

export function getConstructionReservedWorkers(
  settlement: Settlement,
  constructions: Construction[]
): WorkerRequirement {
  const result = { otroci: 0, plebejci: 0, patricijove: 0 };
  for (const c of constructions.filter((c) => c.settlementId === settlement.id)) {
    const config = getBuildingConfig(c.buildingKey);
    if (!config) continue;
    if (c.type === "build") {
      const w = getEffectiveBuildingWorkers(config, 1);
      result.otroci += w.otroci;
      result.plebejci += w.plebejci;
      result.patricijove += w.patricijove;
    } else {
      const instance = settlement.buildings.find((b) => b.id === c.buildingInstanceId);
      if (!instance) continue;
      const curr = getEffectiveBuildingWorkers(config, instance.level);
      const next = getEffectiveBuildingWorkers(config, instance.level + 1);
      result.otroci += Math.max(0, next.otroci - curr.otroci);
      result.plebejci += Math.max(0, next.plebejci - curr.plebejci);
      result.patricijove += Math.max(0, next.patricijove - curr.patricijove);
    }
  }
  return result;
}

export function getAvailableWorkers(settlement: Settlement, constructions?: Construction[]): WorkerRequirement {
  const employed = getSettlementEmployedWorkers(settlement);
  const reserved = constructions
    ? getConstructionReservedWorkers(settlement, constructions)
    : { otroci: 0, plebejci: 0, patricijove: 0 };
  return {
    otroci: settlement.population.otroci - employed.otroci - reserved.otroci,
    plebejci: settlement.population.plebejci - employed.plebejci - reserved.plebejci,
    patricijove: settlement.population.patricijove - employed.patricijove - reserved.patricijove,
  };
}

export function hasEnoughWorkers(available: WorkerRequirement, needed: WorkerRequirement): boolean {
  return available.otroci >= needed.otroci
      && available.plebejci >= needed.plebejci
      && available.patricijove >= needed.patricijove;
}

export function getMaxPerSettlement(config: BuildingConfigEntry, settlementAge: Age): number {
  const ageIdx = AGE_ORDER.indexOf(settlementAge);
  const map = config.maxPerSettlementByAge;
  let result: number | undefined;
  let bestIdx = -1;
  for (const [age, count] of Object.entries(map) as [Age, number][]) {
    const idx = AGE_ORDER.indexOf(age);
    if (idx <= ageIdx && idx > bestIdx) {
      bestIdx = idx;
      result = count;
    }
  }
  return result ?? 0;
}

export function getMaxBuildingLevel(config: BuildingConfigEntry, settlementAge: Age, playerAge?: PlayerAge): number {
  const ageIdx = AGE_ORDER.indexOf(settlementAge);
  const minAgeIdx = AGE_ORDER.indexOf(config.minAge);
  if (ageIdx < minAgeIdx) return 0;

  if (config.minPlayerAge && playerAge !== undefined) {
    const playerAgeIdx = PLAYER_AGE_ORDER.indexOf(playerAge);
    const minPlayerAgeIdx = PLAYER_AGE_ORDER.indexOf(config.minPlayerAge);
    if (playerAgeIdx < minPlayerAgeIdx) return 0;
  }

  const map = config.maxLevelByAge;
  let result: number | undefined;
  let bestIdx = -1;
  for (const [age, level] of Object.entries(map) as [Age, number][]) {
    const idx = AGE_ORDER.indexOf(age);
    if (idx <= ageIdx && idx > bestIdx) {
      bestIdx = idx;
      result = level;
    }
  }
  if (result === 0) return 0;
  return Math.min(result ?? config.levels.length, config.levels.length);
}

export function canAfford(resources: Resources, cost: Partial<Record<ResourceKey, number>>): boolean {
  for (const [key, amount] of Object.entries(cost)) {
    if ((resources[key as ResourceKey] ?? 0) < (amount ?? 0)) return false;
  }
  return true;
}


export function checkBuildingRequires(
  requires: BuildingRequires | undefined,
  buildings: SettlementBuilding[]
): boolean {
  if (!requires || requires.length === 0) return true;
  const builtKeys = new Set(buildings.map((b) => b.buildingKey));
  return requires.every((item) =>
    Array.isArray(item)
      ? item.some((key) => builtKeys.has(key))
      : builtKeys.has(item)
  );
}

export { type SettlementBuildingRequirement };

export function checkSettlementBuildingRequires(
  settlementRequires: SettlementBuildingRequirement[] | undefined,
  buildings: SettlementBuilding[]
): boolean {
  if (!settlementRequires || settlementRequires.length === 0) return true;
  return settlementRequires.every(({ buildingKey, minCount = 1, minLevel = 1 }) => {
    const matching = buildings.filter(
      (b) => b.buildingKey === buildingKey && b.level >= minLevel
    );
    return matching.length >= minCount;
  });
}

export function canUpgradeSettlementBuilding(
  building: SettlementBuilding,
  settlement: Settlement,
  resources: Resources,
  upgradeConstruction: Construction | undefined,
  slotsUsed: number,
  maxSlots: number,
  playerAge?: PlayerAge
): boolean {
  const config = getBuildingConfig(building.buildingKey);
  if (!config) return false;
  const isMaxAbsolute = building.level >= config.levels.length;
  const maxLevel = getMaxBuildingLevel(config, settlement.age, playerAge);
  const isMaxLevel = isMaxAbsolute || building.level >= maxLevel;
  if (isMaxLevel || upgradeConstruction || slotsUsed >= maxSlots) return false;
  const upgradeCost = getBuildCost(building.buildingKey, building.level + 1);
  const nextLevelCfg = config.levels.find((l) => l.level === building.level + 1);
  if (nextLevelCfg?.minPlayerAge && playerAge !== undefined) {
    const playerAgeIdx = PLAYER_AGE_ORDER.indexOf(playerAge);
    const minPlayerAgeIdx = PLAYER_AGE_ORDER.indexOf(nextLevelCfg.minPlayerAge);
    if (playerAgeIdx < minPlayerAgeIdx) return false;
  }
  const currentWorkers = getEffectiveBuildingWorkers(config, building.level);
  const nextWorkers = getEffectiveBuildingWorkers(config, building.level + 1);
  const available = getAvailableWorkers(settlement);
  const workersOk =
    available.otroci >= nextWorkers.otroci - currentWorkers.otroci &&
    available.plebejci >= nextWorkers.plebejci - currentWorkers.plebejci &&
    available.patricijove >= nextWorkers.patricijove - currentWorkers.patricijove;
  return (
    canAfford(resources, upgradeCost) &&
    checkBuildingRequires(nextLevelCfg?.requires, settlement.buildings) &&
    checkSettlementBuildingRequires(nextLevelCfg?.settlementRequires, settlement.buildings) &&
    workersOk
  );
}
