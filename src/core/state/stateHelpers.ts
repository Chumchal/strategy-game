import { SATISFACTION } from "@/config/satisfaction";
import type { GameState, MessageConfig, Settlement } from "@/core/types/game";
import { EMPTY_POPULATION, mapPopulation } from "@/core/utils/population";
import { createMessage } from "@/features/events/utils/messageUtils";
import { initQuestsForAge } from "@/features/quests/utils/questUtils";

// Výchozí hodnoty spokojenosti nového sídla
export function createSatisfactionState(): Pick<
  Settlement,
  "satisfaction" | "departed" | "unrestReported"
> {
  return {
    satisfaction: mapPopulation(() => SATISFACTION.initial),
    departed: EMPTY_POPULATION,
    unrestReported: false,
  };
}

/**
 * Doplní pole chybějící ve starších uložených hrách.
 * @param {GameState} state - Stav načtený z úložiště, může pocházet ze starší verze hry.
 * @returns {GameState} - Stav se všemi volitelnými poli nastavenými na výchozí hodnotu.
 */
export function normalizeGameState(state: GameState): GameState {
  return {
    ...state,
    settlements: state.settlements.map((s) =>
      s.satisfaction ? s : { ...s, ...createSatisfactionState() }
    ),
    constructions: state.constructions ?? [],
    quests: state.quests ?? initQuestsForAge("Tribun"),
    messages: state.messages ?? [],
    debt: state.debt ?? 0,
    tradeAgreements: state.tradeAgreements ?? {},
    minigames: state.minigames ?? { lastPlayedAt: {} },
  };
}

// Aplikuje změnu a aktualizuje čas posledního uložení
export function patchState(state: GameState, patch: Partial<GameState>): GameState {
  return { ...state, ...patch, lastSavedAt: new Date().toISOString() };
}

export function findSettlement(state: GameState, settlementId: string): Settlement | undefined {
  return state.settlements.find((s) => s.id === settlementId);
}

export function mapSettlement(
  settlements: Settlement[],
  settlementId: string,
  update: (settlement: Settlement) => Settlement
): Settlement[] {
  return settlements.map((s) => (s.id === settlementId ? update(s) : s));
}

export function appendMessage(
  messages: GameState["messages"] = [],
  config: MessageConfig | undefined
): GameState["messages"] {
  return config ? [...messages, createMessage(config)] : messages;
}
