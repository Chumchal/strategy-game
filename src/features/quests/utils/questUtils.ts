import { QUESTS, type QuestConfig, type QuestObjective } from "@/config/quests";
import type { Age, GameState, Population, QuestProgress } from "@/core/types/game";

export function getQuestConfig(id: string): QuestConfig | null {
  return QUESTS.find((q) => q.id === id) ?? null;
}

export function getQuestsForAge(age: Age): QuestConfig[] {
  return QUESTS.filter((q) => q.age === age);
}

export function getTotalPopulation(gameState: GameState): Population {
  return gameState.settlements.reduce(
    (acc, s) => ({
      otroci: acc.otroci + s.population.otroci,
      plebejci: acc.plebejci + s.population.plebejci,
      patricijove: acc.patricijove + s.population.patricijove,
    }),
    { otroci: 0, plebejci: 0, patricijove: 0 }
  );
}

export function countBuildings(gameState: GameState, buildingKey: string, minLevel: number): number {
  return gameState.settlements.reduce((acc, s) => {
    return acc + s.buildings.filter((b) => b.buildingKey === buildingKey && b.level >= minLevel).length;
  }, 0);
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

export function isQuestReadyToComplete(questId: string, gameState: GameState): boolean {
  const config = getQuestConfig(questId);
  if (!config) return false;
  return config.objectives
    .filter((o) => o.type !== "pay_resource")
    .every((o) => checkObjectiveMet(o, gameState));
}

export function canCompleteQuest(questId: string, gameState: GameState): boolean {
  const config = getQuestConfig(questId);
  if (!config) return false;
  return config.objectives.every((o) => checkObjectiveMet(o, gameState));
}

export function hasPayObjectives(config: QuestConfig): boolean {
  return config.objectives.some((o) => o.type === "pay_resource");
}

export function initQuestsForAge(age: Age): QuestProgress[] {
  return getQuestsForAge(age).map((q) => ({
    questId: q.id,
    status: q.unlockCondition ? "locked" : "active",
  }));
}

export function isUnlockConditionMet(config: QuestConfig, gameState: GameState): boolean {
  if (!config.unlockCondition) return true;
  const { buildingKey, minLevel = 1 } = config.unlockCondition;
  return countBuildings(gameState, buildingKey, minLevel) >= 1;
}
