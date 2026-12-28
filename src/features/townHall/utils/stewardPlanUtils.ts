import { cityGridConfig } from "@/config/buildings/cityGrid";
import { mainGridConfig } from "@/config/buildings/grid";
import settlementAgeRequirements from "@/config/settlementAgeRequirements.json";
import { STEWARD } from "@/config/steward";
import { nextAge } from "@/core/types/game";
import type { GameState, GridId, ResourceAmounts, Resources, Settlement } from "@/core/types/game";
import { countPeople } from "@/core/utils/population";
import { getResourceEntries } from "@/core/utils/resources";
import type { BuildingConditions, SettlementAgeRequirementConditions } from "@/features/age/types";
import {
  canAfford,
  countBuildingsWithPending,
  countMatchingBuildings,
  getAvailableWorkers,
  getBuildCost,
  getBuildingConfig,
  getBuildingName,
  getEffectiveBuildingWorkers,
  getLevelConfig,
  getMaxBuildingLevel,
  getOfferedBuildingKeys,
  getUpgradeStatus,
  hasEnoughWorkers,
  isBuildingUnlocked,
} from "@/features/buildings/utils/buildingUtils";
import type { BuildingConfigEntry } from "@/features/buildings/utils/buildingUtils";
import {
  getInstanceConstruction,
  getMaxConcurrentSlots,
  getSettlementConstructions,
} from "@/features/construction/utils/constructionUtils";
import {
  canPlaceBuildingOnCell,
  getVisibleCells,
  mapByGridPosition,
} from "@/features/grids/utils/gridCellUtils";
import { hashNumber } from "@/features/map/utils/terrainUtils";
import { getDisplayedRate } from "@/features/resources/utils/resourceRateUtils";
import { formatResourceAmounts } from "@/shared/utils/format";
import { getStewardFunds, getWorkingStewards, isAutoDrawing } from "./townHallUtils";

const GRID_CONFIGS = { main: mainGridConfig, city: cityGridConfig };

export interface GridSpot {
  gridId: GridId;
  cell: number;
}

// Co správce udělá teď: postaví, vylepší, nebo čeká a proč
export type StewardPlan =
  | { type: "build"; buildingKey: string; spot: GridSpot }
  | { type: "upgrade"; buildingKey: string; buildingId: string; level: number }
  // budgetSpent = brání mu jen vyčerpaný příděl nebo povolený podíl pokladny
  | { type: "wait"; reason: string; budgetSpent?: boolean };

// Možná stavba nebo vylepšení; nižší rank má přednost
interface Option {
  plan: Exclude<StewardPlan, { type: "wait" }>;
  cost: ResourceAmounts;
  rank: number[];
}

function getSettlementSeed(id: string): number {
  return [...id].reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) | 0, 7);
}

/**
 * Vybere pro budovu pseudonáhodnou volnou buňku; na sousedství nehledí.
 * @param {GameState} state - Stav hry; rozestavěné stavby své buňky blokují.
 * @param {Settlement} settlement - Sídlo, ve kterém se staví.
 * @param {string} buildingKey - Umisťovaná budova.
 * @returns {GridSpot | null} - Mřížka a buňka, nebo null, když pro budovu není místo.
 */
export function pickBuildingSpot(
  state: GameState,
  settlement: Settlement,
  buildingKey: string
): GridSpot | null {
  const constructions = getSettlementConstructions(state.constructions, settlement.id);
  const hasCityCenter = settlement.buildings.some((b) => b.buildingKey === "cityCenter");
  const grids: GridId[] = hasCityCenter ? ["main", "city"] : ["main"];

  for (const gridId of grids) {
    const gridConfig = GRID_CONFIGS[gridId];
    const { cols, rows } = gridConfig.getGridSize(settlement.age);
    const absorbed = gridConfig.getAbsorbedCells();
    const built = mapByGridPosition(settlement.buildings, gridId);
    const pending = mapByGridPosition(constructions, gridId);
    const free = getVisibleCells(cols, rows, gridConfig.getGridMaxCols()).filter(
      (cell) =>
        !absorbed.has(cell) &&
        !built.has(cell) &&
        !pending.has(cell) &&
        canPlaceBuildingOnCell(buildingKey, gridConfig, cell)
    );
    if (free.length === 0) continue;
    const order = settlement.buildings.length + constructions.length;
    const random = hashNumber(getSettlementSeed(settlement.id), order, 17);
    return { gridId, cell: free[Math.floor(random * free.length)] };
  }
  return null;
}

// Jídlo ubývá a zásoba dlouho nevydrží
function isFoodShort(state: GameState): boolean {
  const rate = getDisplayedRate(state, "jidlo", 1) ?? 0;
  return rate < 0 && state.resources.jidlo < -rate * STEWARD.minFoodSeconds;
}

/**
 * Zjistí budovy potřebné k postupu do dalšího věku včetně předpokladů jejich úrovní (např. palisády
 * pro strážnici úrovně 2).
 * @param {Settlement} settlement - Posuzované sídlo.
 * @returns {BuildingConditions} - Nejnižší počet a úroveň podle klíče budovy.
 */
function getRequiredBuildings({ age }: Settlement): BuildingConditions {
  const targetAge = nextAge(age);
  const requirements = settlementAgeRequirements as Record<
    string,
    SettlementAgeRequirementConditions
  >;
  const result: BuildingConditions = {};
  const add = (key: string, count: number, minLevel: number) => {
    const known = result[key] ?? { count: 0, minLevel: 0 };
    const merged = {
      count: Math.max(known.count, count),
      minLevel: Math.max(known.minLevel ?? 0, minLevel),
    };
    if (merged.count === known.count && merged.minLevel === known.minLevel) return;
    result[key] = merged;

    const config = getBuildingConfig(key);
    if (!config) return;
    const levels = config.levels.filter(({ level }) => level <= minLevel);
    for (const { requires, settlementRequires } of [config, ...levels]) {
      for (const item of requires ?? []) if (typeof item === "string") add(item, 1, 1);
      for (const item of settlementRequires ?? []) {
        add(item.buildingKey, item.minCount ?? 1, item.minLevel ?? 1);
      }
    }
  };
  for (const [key, { count, minLevel = 1 }] of Object.entries(
    (targetAge && requirements[targetAge]?.buildings) || {}
  )) {
    add(key, count, minLevel);
  }
  return result;
}

function addsPeople(config: BuildingConfigEntry, level: number): boolean {
  const bonus = getLevelConfig(config, level)?.populationBonus;
  return bonus !== undefined && countPeople(bonus) > 0;
}

function sumCost(cost: ResourceAmounts): number {
  return getResourceEntries(cost).reduce((sum, [, amount]) => sum + amount, 0);
}

function getMissing(funds: Resources, cost: ResourceAmounts): ResourceAmounts {
  return Object.fromEntries(
    getResourceEntries(cost)
      .filter(([key, amount]) => funds[key] < amount)
      .map(([key, amount]) => [key, amount - funds[key]])
  );
}

function describeMissing({ plan }: Option, missing: ResourceAmounts, autoDraw: boolean): string {
  const name = getBuildingName(plan.buildingKey);
  const source = autoDraw ? "Povolený podíl zásob" : "Příděl";
  return `${source} nestačí. Na budovu ${name} chybí ${formatResourceAmounts(missing)}`;
}

/**
 * Rozhodne o dalším kroku správce podsídla. Stavba nové budovy má přednost před vylepšením;
 * bez volných pracovníků jdou napřed obydlí, při nedostatku jídla budovy, které ho vyrábějí.
 * @param {GameState} state - Aktuální stav hry.
 * @param {Settlement} settlement - Podsídlo se správcem.
 * @returns {StewardPlan} - Stavba, na kterou má správce suroviny, nebo důvod čekání.
 */
export function getStewardPlan(state: GameState, settlement: Settlement): StewardPlan {
  const wait = (reason: string): StewardPlan => ({ type: "wait", reason });
  const { steward } = settlement;
  if (!steward) return wait("Sídlo nemá správce");
  if (steward.paused) return wait("Správce má volno");
  if (!getWorkingStewards(state.settlements).some((s) => s.id === settlement.id)) {
    return wait("Radnice na tolik správců nestačí nebo nefunguje");
  }
  if (getResourceEntries(STEWARD.salary).some(([key]) => state.resources[key] <= 0)) {
    return wait("V pokladně není zlato na jeho plat");
  }
  if (!steward.build && !steward.upgrade) return wait("Nemá povoleno stavět ani vylepšovat");
  if (state.constructions.some((c) => c.id === steward.constructionId)) {
    return wait("Dohlíží na stavbu");
  }
  const constructions = getSettlementConstructions(state.constructions, settlement.id);
  if (constructions.length >= getMaxConcurrentSlots(settlement.age)) {
    return wait("Fronta výstavby je plná");
  }

  const available = getAvailableWorkers(settlement, state.constructions);
  const funds = getStewardFunds(state, steward);
  const foodShort = isFoodShort(state);
  const required = getRequiredBuildings(settlement);
  let workersShort = false;
  let foodBlocked = false;
  let spaceShort = false;

  // ---- Nové budovy ----
  const builds: Option[] = [];
  if (steward.build) {
    getOfferedBuildingKeys(settlement, state.constructions, state.age).forEach((key, index) => {
      const config = getBuildingConfig(key);
      if (!config || !isBuildingUnlocked(config, settlement.buildings)) return;
      const count = countBuildingsWithPending(key, settlement, state.constructions);
      const isRequired = count < (required[key]?.count ?? 0);
      if (config.category === "military" && !isRequired) return;
      const isHousing = addsPeople(config, 1);
      if (isHousing && foodShort) {
        foodBlocked = true;
        return;
      }
      if (!hasEnoughWorkers(available, getEffectiveBuildingWorkers(config, 1))) {
        workersShort = true;
        return;
      }
      const spot = pickBuildingSpot(state, settlement, key);
      if (!spot) {
        spaceShort = true;
        return;
      }
      builds.push({
        plan: { type: "build", buildingKey: key, spot },
        cost: getBuildCost(key, 1),
        rank: [
          foodShort && config.category === "food" ? 0 : 1,
          isHousing ? 0 : 1,
          isRequired ? 0 : 1,
          count,
          index,
        ],
      });
    });
  }

  // ---- Vylepšení ----
  const upgrades: Option[] = [];
  if (steward.upgrade) {
    for (const building of settlement.buildings) {
      const config = getBuildingConfig(building.buildingKey);
      if (!config || building.paused || building.damaged) continue;
      const status = getUpgradeStatus({
        building,
        config,
        maxLevel: getMaxBuildingLevel(config, settlement.age, state.age),
        settlementBuildings: settlement.buildings,
        resources: funds,
        available,
        isUpgrading: getInstanceConstruction(state.constructions, building.id) !== undefined,
        hasFreeSlot: true,
        playerAge: state.age,
      });
      const isOpen =
        status.nextLevelConfig &&
        status.requiresMet &&
        status.settlementRequiresMet &&
        status.playerAgeMet &&
        !getInstanceConstruction(state.constructions, building.id);
      if (!isOpen) continue;
      const isHousing = addsPeople(config, status.nextLevel);
      if (isHousing && foodShort) {
        foodBlocked = true;
        continue;
      }
      if (!status.workersOk) {
        workersShort = true;
        continue;
      }
      const { count = 0, minLevel = 1 } = required[building.buildingKey] ?? {};
      const isRequired =
        building.level < minLevel &&
        countMatchingBuildings(settlement.buildings, building.buildingKey, minLevel) < count;
      upgrades.push({
        plan: {
          type: "upgrade",
          buildingKey: building.buildingKey,
          buildingId: building.id,
          level: status.nextLevel,
        },
        cost: status.cost,
        rank: [
          foodShort && config.category === "food" ? 0 : 1,
          isHousing ? 0 : 1,
          isRequired ? 0 : 1,
          building.level,
          sumCost(status.cost),
        ],
      });
    }
  }

  // Přednost obydlí platí, jen když chybějí pracovníci
  const compare = (a: Option, b: Option): number => {
    for (let i = 0; i < a.rank.length; i++) {
      if (i === 1 && !workersShort) continue;
      if (a.rank[i] !== b.rank[i]) return a.rank[i] - b.rank[i];
    }
    return 0;
  };
  const options = [...builds.sort(compare), ...upgrades.sort(compare)];
  const affordable = options.find(({ cost }) => canAfford(funds, cost));
  if (affordable) return affordable.plan;

  if (options.length > 0) {
    const [cheapest] = [...options].sort(
      (a, b) => sumCost(getMissing(funds, a.cost)) - sumCost(getMissing(funds, b.cost))
    );
    const missing = getMissing(funds, cheapest.cost);
    const reason = describeMissing(cheapest, missing, isAutoDrawing(steward, state.settlements));
    return { type: "wait", budgetSpent: true, reason };
  }
  if (foodBlocked) return wait("V říši ubývá jídlo, obydlí nepřidává");
  if (workersShort) return wait("Chybí volní pracovníci");
  if (spaceShort) return wait("V sídle není volné místo");
  if (!steward.build) return wait("Nemá co vylepšit a nové budovy stavět nesmí");
  return wait("Vše, co v tomto věku sídla jde, je hotové");
}
