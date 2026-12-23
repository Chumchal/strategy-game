import type { GameState, MinigamesState } from "@/core/types/game";
import { MINIGAMES_CONFIG } from "@/features/minigames/config/minigamesConfig";
import type { MinigameOutcome } from "@/features/minigames/types";
import {
  canStartMinigame,
  getMinigameReward,
  isMinigameId,
} from "@/features/minigames/utils/minigameAccess";
import { applyResourceDelta } from "./gameState";
import { findSettlement, patchState } from "./stateHelpers";

function getMinigamesState(state: GameState): MinigamesState {
  return state.minigames ?? { lastPlayedAt: {} };
}

/**
 * Začne partii minihry: odečte sázku, spustí cooldown a založí partii s daným id. Cooldown
 * běží od začátku partie, takže opuštěnou partii nejde obejít obnovením stránky.
 * @param {GameState} state - Aktuální stav hry.
 * @param {string} gameId - Minihra, která se začíná hrát.
 * @param {string} settlementId - Sídlo, podle jehož věku se posuzuje dostupnost.
 * @param {number} stake - Vsazené množství suroviny ze stake.resource.
 * @param {string} sessionId - Id partie, kterým se později vyzvedává odměna.
 * @returns {GameState} - Nový stav, nebo tentýž objekt, když partii nelze začít.
 */
export function startMinigame(
  state: GameState,
  gameId: string,
  settlementId: string,
  stake: number,
  sessionId: string
): GameState {
  const settlement = findSettlement(state, settlementId);
  if (!settlement || !isMinigameId(gameId)) return state;

  const minigames = getMinigamesState(state);
  const { resource } = MINIGAMES_CONFIG[gameId].stake;
  const context = {
    settlementAge: settlement.age,
    lastPlayedAt: minigames.lastPlayedAt[gameId],
    availableStake: state.resources[resource],
  };
  if (!canStartMinigame(gameId, context, stake)) return state;

  const startedAt = new Date().toISOString();
  return patchState(state, {
    resources: { ...state.resources, [resource]: state.resources[resource] - stake },
    minigames: {
      lastPlayedAt: { ...minigames.lastPlayedAt, [gameId]: startedAt },
      session: { id: sessionId, gameId, settlementId, stake, startedAt },
    },
  });
}

/**
 * Ukončí partii a připíše odměnu podle výsledku. Bez partie se shodným id nic nedělá, takže
 * odměnu nelze vyzvednout dvakrát.
 * @param {GameState} state - Aktuální stav hry.
 * @param {string} sessionId - Id partie z startMinigame.
 * @param {MinigameOutcome} outcome - Výsledek partie z pohledu hráče.
 * @returns {GameState} - Stav s připsanou odměnou, nebo tentýž objekt.
 */
export function finishMinigame(
  state: GameState,
  sessionId: string,
  outcome: MinigameOutcome
): GameState {
  const minigames = getMinigamesState(state);
  const session = minigames.session;
  if (!session || session.id !== sessionId || !isMinigameId(session.gameId)) return state;

  const reward = getMinigameReward(session.gameId, outcome, session.stake);
  const rewarded = applyResourceDelta(state, reward);
  return patchState(rewarded, { minigames: { lastPlayedAt: minigames.lastPlayedAt } });
}
