import type { GameState, QuestProgress, ResourceAmounts } from "@/core/types/game";
import { addResources, subtractResources } from "@/core/utils/resources";
import { getQuestConfig } from "@/features/quests/utils/questUtils";
import { patchState } from "./stateHelpers";

export function activateQuest(state: GameState, questId: string): GameState {
  return patchState(state, {
    quests: state.quests.map((q): QuestProgress =>
      q.questId === questId && q.status === "locked" ? { ...q, status: "active" } : q
    ),
  });
}

// Odečte placené cíle a připíše odměnu; splnění cílů ověřuje UI
export function completeQuest(state: GameState, questId: string): GameState {
  const config = getQuestConfig(questId);
  if (!config) return state;

  const payment: ResourceAmounts = {};
  for (const obj of config.objectives) {
    if (obj.type === "pay_resource") {
      payment[obj.resource] = (payment[obj.resource] ?? 0) + obj.amount;
    }
  }
  return patchState(state, {
    resources: addResources(subtractResources(state.resources, payment), config.reward),
    quests: state.quests.map((q): QuestProgress =>
      q.questId === questId ? { ...q, status: "completed" } : q
    ),
  });
}
