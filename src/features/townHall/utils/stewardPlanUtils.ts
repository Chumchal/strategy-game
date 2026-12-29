import settlementAgeRequirements from "@/config/settlementAgeRequirements.json";
import { STEWARD } from "@/config/steward";
import { nextAge } from "@/core/types/game";
import type { GameState, ResourceAmounts, Resources, Settlement } from "@/core/types/game";
import { countPeople } from "@/core/utils/population";
import { getResourceEntries } from "@/core/utils/resources";
import { isSettlementAdvanceAllowed } from "@/features/age/utils/settlementAgeUtils";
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
import { getHomeLegate } from "@/features/military/utils/legateBonusUtils";
import { getDisplayedRate } from "@/features/resources/utils/resourceRateUtils";
import { formatResourceAmounts } from "@/shared/utils/format";
import { applyCostDiscount, getBuildDiscounts } from "./buildModifierUtils";
import { getFreeSpots, pickBuildingSpot } from "./layoutUtils";
import type { GridSpot } from "./layoutUtils";
import {
  getStewardFunds,
  getStewardSalary,
  getWorkingStewards,
  isAutoDrawing,
} from "./townHallUtils";

// Co správce udělá teď: postaví, vylepší, nebo čeká a proč
export type StewardPlan =
  | { type: "build"; buildingKey: string; spot: GridSpot }
  | { type: "upgrade"; buildingKey: string; buildingId: string; level: number }
  // budgetSpent = brání mu jen vyčerpaný příděl nebo povolený podíl pokladny
  // needsPlayer = stojí a rozjede ho jen zásah hráče
  | { type: "wait"; reason: string; budgetSpent?: boolean; needsPlayer?: boolean };

// Možná stavba nebo vylepšení; nižší rank má přednost
interface Option {
  // Místo nové budovy se hledá, až když ji správce opravdu zvolí
  plan: { type: "build"; buildingKey: string } | Extract<StewardPlan, { type: "upgrade" }>;
  cost: ResourceAmounts;
  rank: number[];
  // Vojenská budova, kterou postup nevyžaduje; přijde na řadu poslední
  isOptional: boolean;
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

// Vojenské budovy správce staví a vylepšuje jen v sídle, kde působí legát
function isMilitaryAllowed(settlement: Settlement): boolean {
  return getHomeLegate(settlement) !== null;
}

/**
 * Upozornění, že správci k povýšení sídla chybějí už jen vojenské budovy, které bez legáta nestaví.
 * @param {GameState} state - Aktuální stav hry.
 * @param {Settlement} settlement - Podsídlo se správcem.
 * @returns {string | null} - Text pro hráče, nebo null, když není co řešit.
 */
export function getMilitaryNote(state: GameState, settlement: Settlement): string | null {
  if (!settlement.steward || isMilitaryAllowed(settlement)) return null;
  if (!isSettlementAdvanceAllowed(settlement, state.age, state.settlements)) return null;
  const constructions = getSettlementConstructions(state.constructions, settlement.id);
  const missing = Object.entries(getRequiredBuildings(settlement)).filter(
    ([key, { count, minLevel = 1 }]) =>
      countMatchingBuildings(settlement.buildings, key, minLevel) +
        constructions.filter((c) => c.buildingKey === key && c.type !== "repair").length <
      count
  );
  const isMilitary = (key: string) => getBuildingConfig(key)?.category === "military";
  if (missing.length === 0 || !missing.every(([key]) => isMilitary(key))) return null;
  const names = missing.map(
    ([key, { minLevel = 1 }]) =>
      `${getBuildingName(key)}${minLevel > 1 ? ` úrovně ${minLevel}` : ""}`
  );
  return `K povýšení chybí už jen vojenské stavby: ${names.join(", ")}. Bez legáta je správce nestaví, postav je sám, nebo sem pošli legáta.`;
}

function describeMissing({ plan }: Option, missing: ResourceAmounts, autoDraw: boolean): string {
  const name = getBuildingName(plan.buildingKey);
  const source = autoDraw ? "Povolený podíl zásob" : "Příděl";
  return `${source} nestačí. Na budovu ${name} chybí ${formatResourceAmounts(missing)}`;
}

/**
 * Rozhodne o dalším kroku správce podsídla. Stavba nové budovy má přednost před vylepšením;
 * vojenské budovy jen s legátem v sídle; bez volných pracovníků jdou napřed obydlí, při nedostatku jídla budovy, které ho vyrábějí.
 * @param {GameState} state - Aktuální stav hry.
 * @param {Settlement} settlement - Podsídlo se správcem.
 * @returns {StewardPlan} - Stavba, na kterou má správce suroviny, nebo důvod čekání.
 */
export function getStewardPlan(state: GameState, settlement: Settlement): StewardPlan {
  const wait = (reason: string): StewardPlan => ({ type: "wait", reason });
  const stop = (reason: string): StewardPlan => ({ type: "wait", reason, needsPlayer: true });
  const { steward } = settlement;
  if (!steward) return wait("Sídlo nemá správce");
  if (steward.paused) return wait("Správce má volno");
  if (!getWorkingStewards(state.settlements).some((s) => s.id === settlement.id)) {
    return stop("Radnice na tolik správců nestačí nebo nefunguje");
  }
  if (getResourceEntries(getStewardSalary(steward)).some(([key]) => state.resources[key] <= 0)) {
    return stop("V pokladně není zlato na jeho plat");
  }
  if (!steward.build && !steward.upgrade) return stop("Nemá povoleno stavět ani vylepšovat");
  if (state.constructions.some((c) => c.id === steward.constructionId)) {
    return wait("Dohlíží na stavbu");
  }
  const constructions = getSettlementConstructions(state.constructions, settlement.id);
  if (constructions.length >= getMaxConcurrentSlots(settlement.age)) {
    return wait("Fronta výstavby je plná");
  }

  const available = getAvailableWorkers(settlement, state.constructions);
  const funds = getStewardFunds(state, steward);
  const costDiscount = getBuildDiscounts(state, settlement, true).cost;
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
      const isMilitary = config.category === "military";
      if (isMilitary && !isMilitaryAllowed(settlement)) return;
      const isHousing = addsPeople(config, 1);
      if (isHousing && foodShort) {
        foodBlocked = true;
        return;
      }
      if (!hasEnoughWorkers(available, getEffectiveBuildingWorkers(config, 1))) {
        workersShort = true;
        return;
      }
      if (getFreeSpots(state, settlement, key).length === 0) {
        spaceShort = true;
        return;
      }
      builds.push({
        plan: { type: "build", buildingKey: key },
        cost: applyCostDiscount(getBuildCost(key, 1), costDiscount),
        rank: [
          foodShort && config.category === "food" ? 0 : 1,
          isHousing ? 0 : 1,
          isRequired ? 0 : 1,
          count,
          index,
        ],
        isOptional: isMilitary && !isRequired,
      });
    });
  }

  // ---- Vylepšení ----
  const upgrades: Option[] = [];
  if (steward.upgrade) {
    for (const building of settlement.buildings) {
      const config = getBuildingConfig(building.buildingKey);
      if (!config || building.paused || building.damaged) continue;
      const isMilitary = config.category === "military";
      if (isMilitary && !isMilitaryAllowed(settlement)) continue;
      const status = getUpgradeStatus({
        building,
        config,
        maxLevel: getMaxBuildingLevel(config, settlement.age, state.age),
        settlementBuildings: settlement.buildings,
        resources: funds,
        available,
        isUpgrading: getInstanceConstruction(state.constructions, building.id) !== undefined,
        hasFreeSlot: true,
        costDiscount,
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
        isOptional: isMilitary && !isRequired,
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
  const options = [...builds.sort(compare), ...upgrades.sort(compare)].sort(
    (a, b) => Number(a.isOptional) - Number(b.isOptional)
  );
  const affordable = options.find(({ cost }) => canAfford(funds, cost));
  if (affordable) {
    const { plan } = affordable;
    if (plan.type === "upgrade") return plan;
    const spot = pickBuildingSpot(state, settlement, plan.buildingKey);
    if (spot) return { ...plan, spot };
  }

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
