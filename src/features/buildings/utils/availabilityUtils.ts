import type {
  Construction,
  PlayerAge,
  Resources,
  ResourceAmounts,
  Settlement,
  SettlementBuilding,
} from "@/core/types/game";
import { subtractPopulation } from "@/core/utils/population";
import type { BuildingConfigEntry, BuildingLevelConfig, WorkerRequirement } from "../types";
import { applyCostDiscount } from "@/features/townHall/utils/buildModifierUtils";
import {
  BUILDING_KEYS,
  getBuildCost,
  getBuildingConfig,
  getLevelConfig,
  getMaxBuildingLevel,
  getMaxPerSettlement,
} from "./configUtils";
import {
  canAfford,
  checkBuildingRequires,
  checkSettlementBuildingRequires,
  isPlayerAgeReached,
} from "./requirementUtils";
import { getAvailableWorkers, getEffectiveBuildingWorkers, hasEnoughWorkers } from "./workerUtils";

// Sídlo má všechny budovy, které jsou předpokladem stavby
export function isBuildingUnlocked(
  config: BuildingConfigEntry,
  settlementBuildings: SettlementBuilding[]
): boolean {
  return (
    checkBuildingRequires(config.requires, settlementBuildings) &&
    checkSettlementBuildingRequires(config.settlementRequires, settlementBuildings)
  );
}

// Budovy odpovídající věku sídla i hodnosti hráče; ty s nesplněnými předpoklady jsou na konci
export function getBuildingKeysForAge(settlement: Settlement, playerAge: PlayerAge): string[] {
  const unlocked: string[] = [];
  const locked: string[] = [];
  for (const key of BUILDING_KEYS) {
    const config = getBuildingConfig(key);
    if (!config || getMaxBuildingLevel(config, settlement.age, playerAge) === 0) continue;
    (isBuildingUnlocked(config, settlement.buildings) ? unlocked : locked).push(key);
  }
  return [...unlocked, ...locked];
}

// Počet postavených a právě stavěných budov daného druhu v sídle
export function countBuildingsWithPending(
  buildingKey: string,
  settlement: Settlement,
  constructions: Construction[]
): number {
  const built = settlement.buildings.filter((b) => b.buildingKey === buildingKey).length;
  const pending = constructions.filter(
    (c) => c.settlementId === settlement.id && c.buildingKey === buildingKey && c.type === "build"
  ).length;
  return built + pending;
}

// Kolik dalších budov daného druhu lze v sídle při jeho současném věku ještě postavit
export function getRemainingBuildCount(
  buildingKey: string,
  settlement: Settlement,
  constructions: Construction[]
): number {
  const config = getBuildingConfig(buildingKey);
  if (!config) return 0;
  const count = countBuildingsWithPending(buildingKey, settlement, constructions);
  return Math.max(0, getMaxPerSettlement(config, settlement.age) - count);
}

// Nabídka staveb: budovy pro daný věk, které v sídle ještě nedosáhly maximálního počtu.
// Obsahuje i budovy s nesplněnými předpoklady — ty ověřuje isBuildingUnlocked
export function getOfferedBuildingKeys(
  settlement: Settlement,
  constructions: Construction[],
  playerAge: PlayerAge
): string[] {
  return getBuildingKeysForAge(settlement, playerAge).filter(
    (key) => getRemainingBuildCount(key, settlement, constructions) > 0
  );
}

// Vyhodnocení možnosti vylepšit konkrétní budovu
export interface UpgradeStatus {
  nextLevel: number;
  nextLevelConfig: BuildingLevelConfig | undefined;
  cost: ResourceAmounts;
  // Rozdíl pracovníků oproti současné úrovni (může být i záporný)
  workersDiff: WorkerRequirement;
  isMaxAbsolute: boolean;
  isMaxForAge: boolean;
  requiresMet: boolean;
  settlementRequiresMet: boolean;
  playerAgeMet: boolean;
  workersOk: boolean;
  canUpgrade: boolean;
}

interface UpgradeStatusInput {
  building: SettlementBuilding;
  config: BuildingConfigEntry;
  maxLevel: number;
  settlementBuildings: SettlementBuilding[];
  resources: Resources;
  available: WorkerRequirement;
  isUpgrading: boolean;
  hasFreeSlot: boolean;
  playerAge?: PlayerAge;
  // Sleva z ceny platná v sídle (0.1 = −10 %)
  costDiscount?: number;
}

export function getUpgradeStatus({
  building,
  config,
  maxLevel,
  settlementBuildings,
  resources,
  available,
  isUpgrading,
  hasFreeSlot,
  playerAge,
  costDiscount = 0,
}: UpgradeStatusInput): UpgradeStatus {
  const nextLevel = building.level + 1;
  const isMaxAbsolute = building.level >= config.levels.length;
  const isMaxForAge = building.level >= maxLevel && maxLevel < config.levels.length;
  const isMaxLevel = isMaxAbsolute || isMaxForAge;

  const nextLevelConfig = isMaxLevel ? undefined : getLevelConfig(config, nextLevel);
  const cost = isMaxLevel
    ? {}
    : applyCostDiscount(getBuildCost(building.buildingKey, nextLevel), costDiscount);
  const workersDiff = subtractPopulation(
    getEffectiveBuildingWorkers(config, nextLevel),
    getEffectiveBuildingWorkers(config, building.level)
  );

  const requiresMet = checkBuildingRequires(nextLevelConfig?.requires, settlementBuildings);
  const settlementRequiresMet = checkSettlementBuildingRequires(
    nextLevelConfig?.settlementRequires,
    settlementBuildings
  );
  const playerAgeMet = isPlayerAgeReached(nextLevelConfig?.minPlayerAge, playerAge);
  const workersOk = hasEnoughWorkers(available, workersDiff);

  return {
    nextLevel,
    nextLevelConfig,
    cost,
    workersDiff,
    isMaxAbsolute,
    isMaxForAge,
    requiresMet,
    settlementRequiresMet,
    playerAgeMet,
    workersOk,
    canUpgrade:
      !isMaxLevel &&
      !isUpgrading &&
      hasFreeSlot &&
      canAfford(resources, cost) &&
      requiresMet &&
      settlementRequiresMet &&
      playerAgeMet &&
      workersOk,
  };
}

// Rychlá kontrola pro indikátor v mřížce — nezohledňuje pracovníky rezervované rozestavěnými stavbami
export function canUpgradeSettlementBuilding(
  building: SettlementBuilding,
  settlement: Settlement,
  resources: Resources,
  upgradeConstruction: Construction | undefined,
  slotsUsed: number,
  maxSlots: number,
  playerAge?: PlayerAge,
  costDiscount?: number
): boolean {
  const config = getBuildingConfig(building.buildingKey);
  if (!config) return false;
  return getUpgradeStatus({
    building,
    config,
    maxLevel: getMaxBuildingLevel(config, settlement.age, playerAge),
    settlementBuildings: settlement.buildings,
    resources,
    available: getAvailableWorkers(settlement),
    isUpgrading: upgradeConstruction !== undefined,
    hasFreeSlot: slotsUsed < maxSlots,
    playerAge,
    costDiscount,
  }).canUpgrade;
}
