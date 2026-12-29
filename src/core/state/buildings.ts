import type { Construction, GameState, GridId, SettlementBuilding } from "@/core/types/game";
import { addPopulation, EMPTY_POPULATION, mapPopulation } from "@/core/utils/population";
import { addResources, subtractResources } from "@/core/utils/resources";
import {
  canAfford,
  checkBuildingRequires,
  checkSettlementBuildingRequires,
  countBuildingsWithPending,
  getAvailableWorkers,
  getBuildCost,
  getBuildingConfig,
  getDemolishRefund,
  getEffectiveBuildingWorkers,
  getExtraUpgradeWorkers,
  getLevelConfig,
  getMaxBuildingLevel,
  getMaxPerSettlement,
  getTotalPopulationBonus,
  hasEnoughWorkers,
} from "@/features/buildings/utils/buildingUtils";
import {
  getConstructionDuration,
  getMaxConcurrentSlots,
  getSettlementConstructions,
} from "@/features/construction/utils/constructionUtils";
import { applyCostDiscount, getBuildDiscounts } from "@/features/townHall/utils/buildModifierUtils";
import type { BuildDiscounts } from "@/features/townHall/utils/buildModifierUtils";
import { findSettlement, mapSettlement, patchState } from "./stateHelpers";

// ---- Výstavba ----

function hasFreeConstructionSlot(state: GameState, settlementId: string): boolean {
  const settlement = findSettlement(state, settlementId);
  if (!settlement) return false;
  const active = getSettlementConstructions(state.constructions, settlementId).length;
  return active < getMaxConcurrentSlots(settlement.age);
}

// Zaplatí úroveň budovy po slevě a zařadí stavbu do fronty
function startConstruction(
  state: GameState,
  level: number,
  discounts: BuildDiscounts,
  data: Omit<Construction, "id" | "startedAt" | "duration" | "type"> & { type: "build" | "upgrade" }
): GameState {
  const construction: Construction = {
    id: crypto.randomUUID(),
    ...data,
    startedAt: new Date().toISOString(),
    duration: getConstructionDuration(data.buildingKey, data.type, level) * (1 - discounts.time),
  };
  const cost = applyCostDiscount(getBuildCost(data.buildingKey, level), discounts.cost);
  return patchState(state, {
    resources: subtractResources(state.resources, cost),
    constructions: [...state.constructions, construction],
  });
}

// Předpoklady budovy (requires, settlementRequires, minPlayerAge) ověřuje UI.
// Bez zadaných slev platí ty, které má v sídle hráč; správce předává vlastní
export function buildBuilding(
  state: GameState,
  settlementId: string,
  buildingKey: string,
  gridPosition?: number,
  gridId: GridId = "main",
  stewardDiscounts?: BuildDiscounts
): GameState {
  const config = getBuildingConfig(buildingKey);
  const settlement = findSettlement(state, settlementId);
  if (!config || !settlement) return state;
  const discounts = stewardDiscounts ?? getBuildDiscounts(state, settlement);
  if (getMaxBuildingLevel(config, settlement.age) === 0) return state;

  const count = countBuildingsWithPending(buildingKey, settlement, state.constructions);
  if (count >= getMaxPerSettlement(config, settlement.age)) return state;
  if (!hasFreeConstructionSlot(state, settlementId)) return state;
  const cost = applyCostDiscount(getBuildCost(buildingKey, 1), discounts.cost);
  if (!canAfford(state.resources, cost)) return state;

  const available = getAvailableWorkers(settlement, state.constructions);
  if (!hasEnoughWorkers(available, getEffectiveBuildingWorkers(config, 1))) return state;

  return startConstruction(state, 1, discounts, {
    settlementId,
    buildingKey,
    type: "build",
    gridPosition,
    gridId,
  });
}

export function upgradeBuilding(
  state: GameState,
  settlementId: string,
  buildingInstanceId: string,
  stewardDiscounts?: BuildDiscounts
): GameState {
  const settlement = findSettlement(state, settlementId);
  const instance = settlement?.buildings.find((b) => b.id === buildingInstanceId);
  const config = instance && getBuildingConfig(instance.buildingKey);
  if (!settlement || !instance || !config) return state;
  const discounts = stewardDiscounts ?? getBuildDiscounts(state, settlement);

  const nextLevel = instance.level + 1;
  if (nextLevel > getMaxBuildingLevel(config, settlement.age)) return state;
  if (state.constructions.some((c) => c.buildingInstanceId === buildingInstanceId)) return state;
  if (!hasFreeConstructionSlot(state, settlementId)) return state;
  const cost = applyCostDiscount(getBuildCost(instance.buildingKey, nextLevel), discounts.cost);
  if (!canAfford(state.resources, cost)) return state;

  const available = getAvailableWorkers(settlement, state.constructions);
  if (!hasEnoughWorkers(available, getExtraUpgradeWorkers(config, instance.level))) return state;

  const levelConfig = getLevelConfig(config, nextLevel);
  if (!checkBuildingRequires(levelConfig?.requires, settlement.buildings)) return state;
  if (!checkSettlementBuildingRequires(levelConfig?.settlementRequires, settlement.buildings)) {
    return state;
  }

  return startConstruction(state, nextLevel, discounts, {
    settlementId,
    buildingKey: instance.buildingKey,
    buildingInstanceId,
    type: "upgrade",
  });
}

export function completeConstruction(state: GameState, constructionId: string): GameState {
  const construction = state.constructions.find((c) => c.id === constructionId);
  const settlement = construction && findSettlement(state, construction.settlementId);
  const config = construction && getBuildingConfig(construction.buildingKey);
  if (!construction || !settlement || !config) return state;

  const constructions = state.constructions.filter((c) => c.id !== constructionId);
  if (construction.type === "repair") {
    return patchState(state, {
      settlements: mapSettlement(state.settlements, settlement.id, (s) => ({
        ...s,
        buildings: s.buildings.map((b) =>
          b.id === construction.buildingInstanceId ? { ...b, damaged: false } : b
        ),
      })),
      constructions,
    });
  }

  let level: number;
  let buildings: SettlementBuilding[];
  if (construction.type === "build") {
    level = 1;
    const building: SettlementBuilding = {
      id: crypto.randomUUID(),
      buildingKey: construction.buildingKey,
      level,
      gridPosition: construction.gridPosition,
      gridId: construction.gridId ?? "main",
    };
    buildings = [...settlement.buildings, building];
  } else {
    const instance = settlement.buildings.find((b) => b.id === construction.buildingInstanceId);
    // Budova už nestojí: stavba by jinak navždy zabírala místo ve frontě
    if (!instance) return patchState(state, { constructions });
    level = instance.level + 1;
    buildings = settlement.buildings.map((b) => (b === instance ? { ...b, level } : b));
  }

  const bonus = getLevelConfig(config, level)?.populationBonus ?? EMPTY_POPULATION;
  return patchState(state, {
    settlements: mapSettlement(state.settlements, settlement.id, (s) => ({
      ...s,
      population: addPopulation(s.population, bonus),
      buildings,
    })),
    constructions,
  });
}

// ---- Správa postavených budov ----

export function demolishBuilding(
  state: GameState,
  settlementId: string,
  buildingInstanceId: string
): GameState {
  const instance = findSettlement(state, settlementId)?.buildings.find(
    (b) => b.id === buildingInstanceId
  );
  if (!instance) return state;

  const config = getBuildingConfig(instance.buildingKey);
  const lostPopulation = config
    ? getTotalPopulationBonus(config, instance.level)
    : EMPTY_POPULATION;
  const refund = getDemolishRefund(instance.buildingKey, instance.level);
  return patchState(state, {
    resources: addResources(state.resources, refund),
    // Rozdělané vylepšení nebo oprava budovy zaniká s ní
    constructions: state.constructions.filter((c) => c.buildingInstanceId !== buildingInstanceId),
    settlements: mapSettlement(state.settlements, settlementId, (s) => {
      // Kdo už ze sídla odešel, po demolici se jen nebude mít kam vrátit
      const departed = mapPopulation((cls) => Math.max(0, s.departed[cls] - lostPopulation[cls]));
      const lost = mapPopulation((cls) => lostPopulation[cls] - (s.departed[cls] - departed[cls]));
      return {
        ...s,
        population: mapPopulation((cls) => Math.max(0, s.population[cls] - lost[cls])),
        departed,
        buildings: s.buildings.filter((b) => b.id !== buildingInstanceId),
      };
    }),
  });
}

function updateBuilding(
  state: GameState,
  settlementId: string,
  buildingId: string,
  getPatch: (building: SettlementBuilding) => Partial<SettlementBuilding>
): GameState {
  return patchState(state, {
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({
      ...s,
      buildings: s.buildings.map((b) => (b.id === buildingId ? { ...b, ...getPatch(b) } : b)),
    })),
  });
}

export function toggleBuildingPaused(
  state: GameState,
  settlementId: string,
  buildingId: string
): GameState {
  return updateBuilding(state, settlementId, buildingId, (b) => ({ paused: !b.paused }));
}

export function moveBuildingToGrid(
  state: GameState,
  settlementId: string,
  buildingId: string,
  gridId: GridId
): GameState {
  return updateBuilding(state, settlementId, buildingId, () => ({
    gridId,
    gridPosition: undefined,
  }));
}

export function setGridPosition(
  state: GameState,
  settlementId: string,
  buildingId: string,
  gridPosition: number | undefined,
  gridId?: GridId
): GameState {
  return patchState(state, {
    settlements: mapSettlement(state.settlements, settlementId, (s) => {
      const moving = s.buildings.find((b) => b.id === buildingId);
      const targetGridId = gridId ?? moving?.gridId ?? "main";
      const buildings = s.buildings.map((b) => {
        if (b.id === buildingId) return { ...b, gridPosition, ...(gridId && { gridId }) };
        // Uvolní pozici případnému jinému držiteli ve stejné mřížce
        const isDisplaced =
          gridPosition !== undefined &&
          b.gridPosition === gridPosition &&
          (b.gridId ?? "main") === targetGridId;
        return isDisplaced ? { ...b, gridPosition: undefined } : b;
      });
      return { ...s, buildings };
    }),
  });
}
