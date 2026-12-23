import gameDefaults from "@/config/gameDefaults.json";
import type { GameState, MessageConfig, ResourceAmounts } from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { initQuestsForAge } from "@/features/quests/utils/questUtils";
import { createSettlement } from "./settlements";
import { appendMessage, patchState } from "./stateHelpers";

export function createNewGame(playerName: string): GameState {
  const now = new Date().toISOString();
  const capital = createSettlement({
    name: gameDefaults.startingSettlementName,
    age: "Osada",
    parentId: null,
    population: gameDefaults.startingPopulation,
    foundedAt: now,
  });
  return {
    playerName,
    age: gameDefaults.startingAge as GameState["age"],
    resources: { ...gameDefaults.startingResources },
    settlements: [capital],
    constructions: [],
    quests: initQuestsForAge("Tribun"),
    messages: appendMessage([], gameDefaults.startMessage as MessageConfig | undefined),
    debt: 0,
    selectedSettlementId: capital.id,
    createdAt: now,
    lastSavedAt: now,
  };
}

// Přičte rozdíl surovin; výsledek nikdy neklesne pod nulu
export function applyResourceDelta(state: GameState, delta: ResourceAmounts): GameState {
  const resources = { ...state.resources };
  for (const [key, value] of getResourceEntries(delta)) {
    resources[key] = Math.max(0, resources[key] + (value ?? 0));
  }
  return patchState(state, { resources });
}
