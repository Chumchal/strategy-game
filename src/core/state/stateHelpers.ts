import { EXPEDITIONS } from "@/config/military";
import { SATISFACTION } from "@/config/satisfaction";
import type { GameMessage, GameState, MessageConfig, Settlement } from "@/core/types/game";
import { EMPTY_POPULATION, mapPopulation } from "@/core/utils/population";
import { createMessage } from "@/features/events/utils/messageUtils";
import { EMPTY_EXPLORATION } from "@/features/exploration/utils/explorationUtils";
import { normalizeMap } from "@/features/map/utils/placementUtils";
import { createMilitaryState, EMPTY_MILITARY_STATS } from "@/features/military/utils/armyUtils";
import { initQuestsForAge } from "@/features/quests/utils/questUtils";

// Zprávy tvoří většinu velikosti uložené hry, bez omezení by úložiště časem zaplnily
const MAX_MESSAGES = 200;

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

// Doplní sídlu pole přidaná v novějších verzích hry
function normalizeSettlement(settlement: Settlement): Settlement {
  const isCurrent = settlement.satisfaction && Array.isArray(settlement.military?.garrisons);
  if (isCurrent) return settlement;
  const { garrison, ...military } = { ...createMilitaryState(), ...settlement.military };
  // Jediná posádka ze starších verzí se stane první položkou seznamu
  const garrisons = garrison ? [{ ...garrison, id: `legacy-${settlement.id}` }] : [];
  return {
    ...settlement,
    ...(settlement.satisfaction ? {} : createSatisfactionState()),
    military: { ...military, garrisons: settlement.military?.garrisons ?? garrisons },
  };
}

// Výpravy, které hra už nezná (vyčištění tábora a průzkum nahradily akce na mapě), se zruší
// a jejich oddíl je hned doma
function dropUnknownExpeditions(settlement: Settlement): Settlement {
  const { expedition, expeditionCooldowns } = settlement.military;
  const isKnown = (id: string) => id in EXPEDITIONS;
  const unknownCooldown = Object.keys(expeditionCooldowns).some((id) => !isKnown(id));
  if ((!expedition || isKnown(expedition.id)) && !unknownCooldown) return settlement;
  return {
    ...settlement,
    military: {
      ...settlement.military,
      expedition: expedition && isKnown(expedition.id) ? expedition : undefined,
      expeditionCooldowns: Object.fromEntries(
        Object.entries(expeditionCooldowns).filter(([id]) => isKnown(id))
      ),
    },
  };
}

// Doplní úkoly aktuální hodnosti přidané do hry až po jejím dosažení (např. vojenské)
function addMissingQuests(state: GameState): GameState["quests"] {
  const quests = state.quests ?? initQuestsForAge("Tribun");
  const known = new Set(quests.map((q) => q.questId));
  const missing = initQuestsForAge(state.age).filter((q) => !known.has(q.questId));
  return missing.length > 0 ? [...quests, ...missing] : quests;
}

/**
 * Doplní pole chybějící ve starších uložených hrách.
 * @param {GameState} state - Stav načtený z úložiště, může pocházet ze starší verze hry.
 * @returns {GameState} - Stav se všemi volitelnými poli nastavenými na výchozí hodnotu.
 */
export function normalizeGameState(state: GameState): GameState {
  return {
    ...state,
    settlements: state.settlements.map((s) => dropUnknownExpeditions(normalizeSettlement(s))),
    constructions: state.constructions ?? [],
    quests: addMissingQuests(state),
    messages: state.messages ?? [],
    debt: state.debt ?? 0,
    tradeAgreements: state.tradeAgreements ?? {},
    tradesDone: state.tradesDone ?? 0,
    minigames: state.minigames ?? { lastPlayedAt: {} },
    militaryStats: { ...EMPTY_MILITARY_STATS, ...state.militaryStats },
    map: normalizeMap(state),
    banditCamps: state.banditCamps ?? [],
    exploration: state.exploration ?? EMPTY_EXPLORATION,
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

// Ponechá nejvýš MAX_MESSAGES zpráv: nejdřív ubírá nejstarší přečtené, potom nejstarší nepřečtené
function limitMessages(messages: GameMessage[]): GameMessage[] {
  const excess = messages.length - MAX_MESSAGES;
  if (excess <= 0) return messages;
  const removed = new Set(
    [...messages.filter((m) => m.read), ...messages.filter((m) => !m.read)].slice(0, excess)
  );
  return messages.filter((m) => !removed.has(m));
}

export function appendMessage(
  messages: GameState["messages"] = [],
  config: MessageConfig | undefined
): GameState["messages"] {
  return config ? limitMessages([...messages, createMessage(config)]) : messages;
}
