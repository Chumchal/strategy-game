import { getUnrestMessage, SATISFACTION } from "@/config/satisfaction";
import type { GameState, Population, Settlement } from "@/core/types/game";
import { addPopulation, mapPopulation, POPULATION_CLASSES } from "@/core/utils/population";
import { getAvailableWorkers } from "@/features/buildings/utils/workerUtils";
import {
  getFoodFulfilment,
  getNeedStatuses,
  getTargetSatisfaction,
} from "@/features/satisfaction/utils/satisfactionUtils";
import { getTriumphSatisfactionBonus } from "@/features/military/utils/triumphUtils";
import { getEffectsSatisfactionBonus } from "@/features/townHall/utils/cityBonusUtils";
import { getStewardSatisfactionBonus } from "@/features/townHall/utils/townHallUtils";
import { appendMessage, patchState } from "./stateHelpers";

function moveTowards(value: number, target: number, step: number): number {
  return value < target ? Math.min(target, value + step) : Math.max(target, value - step);
}

function isSame(a: Population, b: Population): boolean {
  return POPULATION_CLASSES.every((cls) => a[cls] === b[cls]);
}

// Třídy, které v sídle žijí nebo z něj odešly
function getPresentClasses({ population, departed }: Settlement) {
  const total = addPopulation(population, departed);
  return POPULATION_CLASSES.filter((cls) => total[cls] > 0);
}

/**
 * Posune spokojenost všech sídel k cíli daném splněním potřeb a při poklesu pošle hráči zprávu.
 * @param {GameState} state - Aktuální stav hry.
 * @param {number} gameSpeed - Rychlost hry; volá se jednou za sekundu.
 * @returns {GameState} - Nový stav, nebo tentýž objekt, pokud se nic nezměnilo.
 */
export function updateSatisfaction(state: GameState, gameSpeed: number): GameState {
  const food = getFoodFulfilment(state);
  const step = SATISFACTION.changePerSecond * gameSpeed;
  let messages = state.messages;

  const settlements = state.settlements.map((s) => {
    const bonus =
      getTriumphSatisfactionBonus(s) +
      getEffectsSatisfactionBonus(s) +
      getStewardSatisfactionBonus(s, state.settlements);
    const target = getTargetSatisfaction(getNeedStatuses(s, food), bonus);
    const satisfaction = mapPopulation((cls) =>
      moveTowards(s.satisfaction[cls], target[cls], step)
    );

    // Další zpráva přijde až po uklidnění všech tříd
    const present = getPresentClasses(s);
    let unrestReported = s.unrestReported;
    if (!unrestReported && present.some((cls) => satisfaction[cls] < SATISFACTION.leaveBelow)) {
      unrestReported = true;
      messages = appendMessage(messages, getUnrestMessage(s.name));
    } else if (present.every((cls) => satisfaction[cls] >= SATISFACTION.returnFrom)) {
      unrestReported = false;
    }

    if (isSame(satisfaction, s.satisfaction) && unrestReported === s.unrestReported) return s;
    return { ...s, satisfaction, unrestReported };
  });

  if (settlements.every((s, i) => s === state.settlements[i])) return state;
  return patchState(state, { settlements, messages });
}

// Z každé nespokojené třídy odejde jeden nezaměstnaný, do spokojené se jeden odešlý vrátí
export function migratePopulation(state: GameState): GameState {
  const settlements = state.settlements.map((s) => {
    const free = getAvailableWorkers(s, state.constructions);
    const leaving = mapPopulation((cls) => {
      if (s.satisfaction[cls] < SATISFACTION.leaveBelow) return free[cls] > 0 ? 1 : 0;
      if (s.satisfaction[cls] >= SATISFACTION.returnFrom) return s.departed[cls] > 0 ? -1 : 0;
      return 0;
    });
    if (POPULATION_CLASSES.every((cls) => leaving[cls] === 0)) return s;
    return {
      ...s,
      population: mapPopulation((cls) => s.population[cls] - leaving[cls]),
      departed: addPopulation(s.departed, leaving),
    };
  });

  if (settlements.every((s, i) => s === state.settlements[i])) return state;
  return patchState(state, { settlements });
}
