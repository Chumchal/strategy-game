import playerAgeReq from "@/config/playerAgeRequirements.json";
import { playerNextAge } from "@/core/types/game";
import type { GameState, MessageConfig, PlayerAge } from "@/core/types/game";
import { checkPlayerAgeRequirements } from "@/features/age/utils/playerAgeUtils";
import { getQuestsByStatus, initQuestsForAge } from "@/features/quests/utils/questUtils";
import { appendMessage, patchState } from "./stateHelpers";

// Hodnost, jejíž podmínky hráč splňuje, jinak null
function getAvailablePlayerAge(state: GameState): PlayerAge | null {
  const target = playerNextAge(state.age);
  return target && checkPlayerAgeRequirements(target, state).met ? target : null;
}

// Zamčené úkoly postupu nebrání, aktivní ano
export function canUpgradePlayerAge(state: GameState): boolean {
  return getAvailablePlayerAge(state) !== null && getQuestsByStatus(state, "active").length === 0;
}

// Dokončení úkolů zde neověřujeme, hlídá ho UI přes canUpgradePlayerAge
export function upgradePlayerAge(state: GameState): GameState {
  const target = getAvailablePlayerAge(state);
  if (!target) return state;
  const knownQuestIds = new Set(state.quests.map((q) => q.questId));
  const newQuests = initQuestsForAge(target).filter((q) => !knownQuestIds.has(q.questId));
  const config = (playerAgeReq as Record<string, { message?: MessageConfig }>)[target];
  return patchState(state, {
    age: target,
    quests: [...state.quests, ...newQuests],
    messages: appendMessage(state.messages, config?.message),
  });
}
