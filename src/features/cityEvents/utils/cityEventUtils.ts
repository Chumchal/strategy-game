import { CITY_EVENT, CITY_EVENTS } from "@/config/cityEvents";
import type { CityEventChoice, CityEventConfig } from "@/config/cityEvents";
import { AGE_ORDER } from "@/core/types/game";
import type { CityEventId, GameState, ResourceAmounts, Settlement } from "@/core/types/game";
import { countPeople } from "@/core/utils/population";
import { getResourceEntries } from "@/core/utils/resources";
import { canAfford } from "@/features/buildings/utils/requirementUtils";
import { isBuildingActive } from "@/features/military/utils/armyUtils";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import { formatPercentChange, formatResourceAmounts } from "@/shared/utils/format";

// Sídla, ve kterých se mohou události stát
export function getEventSettlements(settlements: Settlement[]): Settlement[] {
  const minIndex = AGE_ORDER.indexOf(CITY_EVENT.minAge);
  return settlements.filter((s) => AGE_ORDER.indexOf(s.age) >= minIndex);
}

function isEventPossible(config: CityEventConfig, settlement: Settlement): boolean {
  const { buildings = [], minPeople = 0, minPlebejci = 0 } = config;
  return (
    countPeople(settlement.population) >= minPeople &&
    settlement.population.plebejci >= minPlebejci &&
    buildings.every((key) =>
      settlement.buildings.some((b) => b.buildingKey === key && isBuildingActive(b))
    )
  );
}

/**
 * Vylosuje událost, pro kterou má některé město splněné podmínky; předchozí se neopakuje.
 * @param {GameState} state - Aktuální stav hry.
 * @param {Function} rng - Zdroj náhody 0–1.
 * @returns {object | null} - Událost a sídlo, nebo null, když žádná nastat nemůže.
 */
export function pickCityEvent(
  state: GameState,
  rng: () => number
): { id: CityEventId; settlementId: string } | null {
  const cities = getEventSettlements(state.settlements);
  if (cities.length === 0) return null;
  const city = cities[Math.floor(rng() * cities.length)];
  const possible = (Object.keys(CITY_EVENTS) as CityEventId[]).filter(
    (id) => id !== state.lastCityEventId && isEventPossible(CITY_EVENTS[id], city)
  );
  if (possible.length === 0) return null;
  return { id: possible[Math.floor(rng() * possible.length)], settlementId: city.id };
}

function scaleAmounts(amounts: ResourceAmounts | undefined, scale: number): ResourceAmounts {
  return Object.fromEntries(
    getResourceEntries(amounts ?? {}).map(([key, amount]) => [key, amount * scale])
  );
}

// Volby události s částkami podle věku sídla
export function getCityEventChoices(id: CityEventId, settlement: Settlement): CityEventChoice[] {
  const scale = CITY_EVENT.scaleByAge[settlement.age];
  return CITY_EVENTS[id].choices.map((choice) => ({
    ...choice,
    cost: scaleAmounts(choice.cost, scale),
    reward: scaleAmounts(choice.reward, scale),
    penalty: scaleAmounts(choice.penalty, scale),
  }));
}

// Důvod, proč volbu nelze zvolit, jinak null
export function getCityEventChoiceBlocker(
  state: GameState,
  choice: CityEventChoice
): string | null {
  return canAfford(state.resources, choice.cost ?? {}) ? null : "Nedostatek surovin";
}

// Změny produkce, stejné hodnoty pro všechny suroviny shrne do jedné
export function describeProduction(production: ResourceAmounts): string {
  const entries = getResourceEntries(production);
  const values = new Set(entries.map(([, value]) => value));
  if (entries.length === Object.keys(RESOURCE_LABELS).length && values.size === 1) {
    return `veškerá produkce ${formatPercentChange(entries[0][1])}`;
  }
  return entries
    .map(([key, value]) => `${RESOURCE_LABELS[key].toLowerCase()} ${formatPercentChange(value)}`)
    .join(", ");
}

function formatPoints(points: number): string {
  return `${points > 0 ? "+" : "−"}${Math.abs(points)}`;
}

// Cena a následky volby pro hráče, každý na jeden řádek
export function describeChoice(choice: CityEventChoice): string[] {
  const { cost = {}, reward = {}, penalty = {}, effect, satisfaction, leavingShare } = choice;
  const lines: string[] = [];
  if (Object.keys(cost).length > 0) lines.push(`Stojí ${formatResourceAmounts(cost)}`);
  if (Object.keys(reward).length > 0) lines.push(`Zisk ${formatResourceAmounts(reward)}`);
  if (Object.keys(penalty).length > 0) lines.push(`Ztráta ${formatResourceAmounts(penalty)}`);
  if (effect) {
    const changes = [
      effect.production && describeProduction(effect.production),
      effect.satisfaction && `cílová spokojenost ${formatPoints(effect.satisfaction)}`,
    ].filter(Boolean);
    lines.push(`Na ${effect.duration / 60} min: ${changes.join(", ")}`);
  }
  if (satisfaction) lines.push(`Spokojenost ${formatPoints(satisfaction)}`);
  if (leavingShare) lines.push(`Odejde ${Math.round(leavingShare * 100)} % lidí`);
  if (choice.damages) lines.push("Budova bude poškozená");
  return lines.length > 0 ? lines : ["Bez následků"];
}
