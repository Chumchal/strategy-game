import { QUESTS } from "../config";
import type { QuestConfig, QuestObjective, UnlockCondition } from "../types";
import type { PlayerAge, GameState, Population, QuestProgress, UnitKey } from "@/core/types/game";
import { POPULATION_CLASSES, sumPopulations } from "@/core/utils/population";
import { countMatchingBuildings } from "@/features/buildings/utils/buildingUtils";
import { isGarrisonStationed } from "@/features/military/utils/armyUtils";
import { countVici } from "@/features/vici/utils/vicusBonusUtils";

export function getQuestConfig(id: string): QuestConfig | null {
  return QUESTS.find((q) => q.id === id) ?? null;
}

export function getQuestsForAge(age: PlayerAge): QuestConfig[] {
  return QUESTS.filter((q) => q.age === age);
}

// Úkoly dané epochy, které má hráč v požadovaném stavu
export function getQuestsByStatus(
  { age, quests }: GameState,
  status: QuestProgress["status"]
): QuestConfig[] {
  return getQuestsForAge(age).filter(
    (q) => quests.find((p) => p.questId === q.id)?.status === status
  );
}

export function getTotalPopulation(gameState: GameState): Population {
  return sumPopulations(gameState.settlements.map((s) => s.population));
}

export function countBuildings(
  gameState: GameState,
  buildingKey: string,
  minLevel: number
): number {
  return countMatchingBuildings(
    gameState.settlements.flatMap((s) => s.buildings),
    buildingKey,
    minLevel
  );
}

export function countUnits(gameState: GameState, unit: UnitKey): number {
  return gameState.settlements.reduce((sum, s) => sum + s.military.army[unit], 0);
}

export function countBattlesWon(gameState: GameState, kind?: "barbarians"): number {
  const stats = gameState.militaryStats;
  return (kind === "barbarians" ? stats?.barbariansRepelled : stats?.battlesWon) ?? 0;
}

export function countStationedGarrisons(gameState: GameState): number {
  return gameState.settlements.reduce(
    (sum, s) => sum + (s.military.garrisons ?? []).filter(isGarrisonStationed).length,
    0
  );
}

// Bezpečnost hlavního sídla, které nemá rodiče
export function getCapitalSecurity(gameState: GameState): number {
  return gameState.settlements.find((s) => s.parentId === null)?.military.security ?? 0;
}

// Spokojenost nejméně spokojené třídy, která v hlavním sídle žije
export function getCapitalSatisfaction(gameState: GameState): number {
  const capital = gameState.settlements.find((s) => s.parentId === null);
  const classes = POPULATION_CLASSES.filter((cls) => (capital?.population[cls] ?? 0) > 0);
  if (!capital || classes.length === 0) return 0;
  return Math.min(...classes.map((cls) => capital.satisfaction[cls]));
}

export function countCityFocuses(gameState: GameState): number {
  return gameState.settlements.filter((s) => s.focus).length;
}

export function checkObjectiveMet(obj: QuestObjective, gameState: GameState): boolean {
  switch (obj.type) {
    case "build":
      return countBuildings(gameState, obj.buildingKey, obj.minLevel) >= obj.count;
    case "have_resource":
      return (gameState.resources[obj.resource] ?? 0) >= obj.amount;
    case "pay_resource":
      return (gameState.resources[obj.resource] ?? 0) >= obj.amount;
    case "population": {
      const pop = getTotalPopulation(gameState);
      return pop[obj.cls] >= obj.amount;
    }
    case "settlements":
      return gameState.settlements.filter((s) => s.age === obj.age).length >= obj.count;
    case "army":
      return countUnits(gameState, obj.unit) >= obj.amount;
    case "battles_won":
      return countBattlesWon(gameState, obj.kind) >= obj.count;
    case "garrisons":
      return countStationedGarrisons(gameState) >= obj.count;
    case "triumphs":
      return (gameState.militaryStats?.triumphs ?? 0) >= obj.count;
    case "expeditions":
      return (gameState.militaryStats?.expeditionsDone ?? 0) >= obj.count;
    case "camps_destroyed":
      return (gameState.militaryStats?.campsDestroyed ?? 0) >= obj.count;
    case "leader_defeated":
      return (gameState.militaryStats?.leadersDefeated ?? 0) >= obj.count;
    case "vici":
      return countVici(gameState.settlements, obj.minLevel) >= obj.count;
    case "trades":
      return (gameState.tradesDone ?? 0) >= obj.count;
    case "explored":
      return (gameState.exploration?.explored.length ?? 0) >= obj.count;
    case "purchase_agreement":
      return (gameState.tradeAgreements?.[obj.resource] ?? 0) > 0;
    case "city_focus":
      return countCityFocuses(gameState) >= obj.count;
    case "architect":
      return gameState.architect !== undefined;
    case "legate":
      return gameState.settlements.some((s) => s.military.legate);
    case "satisfaction":
      return getCapitalSatisfaction(gameState) >= obj.amount;
    case "security":
      return getCapitalSecurity(gameState) >= obj.amount;
  }
}

export function canCompleteQuest(questId: string, gameState: GameState): boolean {
  const config = getQuestConfig(questId);
  if (!config) return false;
  return config.objectives.every((o) => checkObjectiveMet(o, gameState));
}

export function initQuestsForAge(age: PlayerAge): QuestProgress[] {
  return getQuestsForAge(age).map((q) => ({
    questId: q.id,
    status: q.unlockCondition ? "locked" : "active",
  }));
}

// Podmínka odemknutí je tvarem shodná s cílem úkolu, jen počet budov je nepovinný
function isUnlockConditionItemMet(cond: UnlockCondition, gameState: GameState): boolean {
  return checkObjectiveMet(
    cond.type === "build" ? { ...cond, count: cond.count ?? 1 } : cond,
    gameState
  );
}

export function isUnlockConditionMet(config: QuestConfig, gameState: GameState): boolean {
  if (!config.unlockCondition) return true;
  return config.unlockCondition.every((cond) => isUnlockConditionItemMet(cond, gameState));
}
