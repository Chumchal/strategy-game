import { EXPLORATION } from "@/config/exploration";
import type { GameState, HexCoord } from "@/core/types/game";
import { addResources, subtractResources } from "@/core/utils/resources";
import {
  EMPTY_EXPLORATION,
  getExplorationBlocker,
  getExplorationDuration,
  getFind,
  isExplorationFinished,
} from "@/features/exploration/utils/explorationUtils";
import { hexKey } from "@/features/map/utils/hexUtils";
import { formatResourceAmounts } from "@/shared/utils/format";
import { appendMessage, patchState } from "./stateHelpers";

// Zaplatí zásoby a vyšle zvědy na pole; když to nejde, vrací tentýž stav
export function startExploration(state: GameState, position: HexCoord): GameState {
  if (!state.map || getExplorationBlocker(state, position)) return state;
  return patchState(state, {
    resources: subtractResources(state.resources, EXPLORATION.cost),
    exploration: {
      ...(state.exploration ?? EMPTY_EXPLORATION),
      party: {
        position,
        startedAt: new Date().toISOString(),
        duration: getExplorationDuration(state.map, position),
      },
    },
  });
}

// Připíše nález a pošle zprávu, pokud se zvědové do okamžiku `now` (ms) vrátili
export function completeExploration(state: GameState, now: number): GameState {
  const { map, exploration } = state;
  if (!map || !exploration?.party || !isExplorationFinished(exploration, now)) return state;
  const { position } = exploration.party;
  const { label, text, reward } = getFind(map.seed, position);
  const gain = formatResourceAmounts(reward);
  return patchState(state, {
    resources: addResources(state.resources, reward),
    exploration: { explored: [...exploration.explored, hexKey(position)] },
    messages: appendMessage(state.messages, {
      title: `Zvědové se vrátili: ${label}`,
      text: gain ? `${text} Zisk: ${gain}.` : text,
      autoOpen: false,
    }),
  });
}
