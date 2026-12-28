import { CITY_EVENT, CITY_EVENTS } from "@/config/cityEvents";
import type { CityEventChoice } from "@/config/cityEvents";
import type { GameState, Settlement } from "@/core/types/game";
import {
  addPopulation,
  EMPTY_POPULATION,
  mapPopulation,
  subtractPopulation,
} from "@/core/utils/population";
import { addResources, getResourceEntries, subtractResources } from "@/core/utils/resources";
import {
  describeChoice,
  getCityEventChoiceBlocker,
  getCityEventChoices,
  getEventSettlements,
  pickCityEvent,
} from "@/features/cityEvents/utils/cityEventUtils";
import { getInstanceConstruction } from "@/features/construction/utils/constructionUtils";
import { isBuildingActive } from "@/features/military/utils/armyUtils";
import { applyResourceDelta } from "./gameState";
import { appendMessage, findSettlement, mapSettlement, patchState } from "./stateHelpers";

// Odpočítá zbývající čas účinků a zaměření; beze změny vrací totéž sídlo
function advanceTimers(settlement: Settlement, seconds: number): Settlement {
  const { effects = [], focus } = settlement;
  const isFocusLocked = focus !== undefined && focus.secondsLeft > 0;
  if (effects.length === 0 && !isFocusLocked) return settlement;
  return {
    ...settlement,
    effects: effects
      .map((effect) => ({ ...effect, secondsLeft: effect.secondsLeft - seconds }))
      .filter(({ secondsLeft }) => secondsLeft > 0),
    focus: focus && { ...focus, secondsLeft: Math.max(0, focus.secondsLeft - seconds) },
  };
}

// Následky volby v sídle: účinek, spokojenost, odchod lidí a poškozená budova
function applyToSettlement(
  settlement: Settlement,
  choice: CityEventChoice,
  { constructions }: GameState
): Settlement {
  const { effect, satisfaction = 0, leavingShare = 0, damages } = choice;
  const leaving = leavingShare
    ? mapPopulation((cls) => Math.floor(settlement.population[cls] * leavingShare))
    : EMPTY_POPULATION;
  // Budovu, kterou právě někdo vylepšuje, požár vynechá, pokud má jinou
  const targets = settlement.buildings.filter(
    (b) => b.buildingKey === damages && isBuildingActive(b)
  );
  const damaged =
    targets.find((b) => !getInstanceConstruction(constructions, b.id)) ?? targets.at(0);
  return {
    ...settlement,
    population: subtractPopulation(settlement.population, leaving),
    departed: addPopulation(settlement.departed, leaving),
    satisfaction: mapPopulation((cls) =>
      Math.max(0, Math.min(100, settlement.satisfaction[cls] + satisfaction))
    ),
    buildings: settlement.buildings.map((b) => (b === damaged ? { ...b, damaged: true } : b)),
    effects: effect
      ? [
          ...(settlement.effects ?? []),
          {
            label: effect.label,
            secondsLeft: effect.duration,
            production: effect.production,
            satisfaction: effect.satisfaction,
          },
        ]
      : settlement.effects,
  };
}

/**
 * Provede volbu v čekající události a pošle hráči zprávu s výsledkem.
 * @param {GameState} state - Aktuální stav hry.
 * @param {string} choiceId - Id volby z konfigurace události.
 * @returns {GameState} - Nový stav, nebo tentýž objekt, když volba neexistuje či na ni nejsou suroviny.
 */
export function resolveCityEvent(state: GameState, choiceId: string): GameState {
  const { cityEvent } = state;
  const settlement = cityEvent && findSettlement(state, cityEvent.settlementId);
  if (!cityEvent || !settlement) return state;
  const choice = getCityEventChoices(cityEvent.id, settlement).find(({ id }) => id === choiceId);
  if (!choice || getCityEventChoiceBlocker(state, choice)) return state;

  const paid = {
    ...state,
    resources: addResources(
      subtractResources(state.resources, choice.cost ?? {}),
      choice.reward ?? {}
    ),
  };
  const penalty = Object.fromEntries(
    getResourceEntries(choice.penalty ?? {}).map(([key, amount]) => [key, -amount])
  );
  return patchState(applyResourceDelta(paid, penalty), {
    settlements: mapSettlement(state.settlements, settlement.id, (s) =>
      applyToSettlement(s, choice, state)
    ),
    cityEvent: undefined,
    lastCityEventId: cityEvent.id,
    messages: appendMessage(state.messages, {
      title: `${CITY_EVENTS[cityEvent.id].title}: ${settlement.name}`,
      text: `${choice.result} ${describeChoice(choice).join(". ")}.`,
      autoOpen: false,
    }),
  });
}

// Naplánuje další událost, nebo ji po uplynutí odpočtu vyvolá
function advanceSchedule(state: GameState, seconds: number, rng: () => number): GameState {
  if (getEventSettlements(state.settlements).length === 0) return state;
  const [min, max] = CITY_EVENT.interval;
  const rollInterval = () => min + rng() * (max - min);
  if (state.nextCityEventIn === undefined) {
    const isFirst = state.lastCityEventId === undefined;
    return patchState(state, {
      nextCityEventIn: isFirst ? CITY_EVENT.firstDelay : rollInterval(),
    });
  }
  const nextCityEventIn = state.nextCityEventIn - seconds;
  if (nextCityEventIn > 0) return patchState(state, { nextCityEventIn });

  const event = pickCityEvent(state, rng);
  if (!event) return patchState(state, { nextCityEventIn: rollInterval() });
  return patchState(state, {
    nextCityEventIn: undefined,
    cityEvent: { ...event, secondsLeft: CITY_EVENT.decisionSeconds },
  });
}

/**
 * Sekundový krok městských událostí: dočasné účinky, zaměření měst, čekající událost a odpočet
 * do další. Kdo nerozhodne včas, dostane poslední volbu.
 * @param {GameState} state - Aktuální stav hry.
 * @param {number} seconds - Uplynulé herní sekundy.
 * @param {Function} rng - Zdroj náhody 0–1.
 * @param {boolean} eventsRunning - False zastaví události (stránka miniher); účinky běží dál.
 * @returns {GameState} - Nový stav, nebo tentýž objekt, pokud se nic nezměnilo.
 */
export function updateCityEvents(
  state: GameState,
  seconds: number,
  rng: () => number,
  eventsRunning = true
): GameState {
  const settlements = state.settlements.map((s) => advanceTimers(s, seconds));
  const next = settlements.every((s, i) => s === state.settlements[i])
    ? state
    : patchState(state, { settlements });
  if (!eventsRunning) return next;

  const { cityEvent } = next;
  if (!cityEvent) return advanceSchedule(next, seconds, rng);
  const secondsLeft = cityEvent.secondsLeft - seconds;
  if (secondsLeft > 0) return patchState(next, { cityEvent: { ...cityEvent, secondsLeft } });
  const fallback = CITY_EVENTS[cityEvent.id].choices.at(-1);
  return fallback ? resolveCityEvent(next, fallback.id) : next;
}
