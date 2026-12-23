import { QUESTS } from "../config";
import type { QuestConfig, QuestObjective, UnlockCondition } from "../types";
import type { PlayerAge, GameState, Population, QuestProgress } from "@/core/types/game";
import { sumPopulations } from "@/core/utils/population";
import { countMatchingBuildings } from "@/features/buildings/utils/buildingUtils";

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
