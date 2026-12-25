import type { GameState, HexCoord, MapRoad } from "@/core/types/game";
import { subtractResources } from "@/core/utils/resources";
import { getMoveBlocker, getPlacementBlocker } from "@/features/map/utils/placementUtils";
import { getRoadBlocker, getRoadOffer } from "@/features/map/utils/roadNetworkUtils";
import { getTerritoryRadius } from "@/features/map/utils/territoryUtils";
import { findSettlement, mapSettlement, patchState } from "./stateHelpers";

/**
 * Přesune sídlo na jiné pole. Cesty, které v něm končí, a jeho vici zaniknou bez náhrady. Zda je přesun
 * povolený v nastavení hry, ověřuje UI.
 * @param {GameState} state - Aktuální stav hry.
 * @param {string} settlementId - Přesouvané sídlo.
 * @param {HexCoord} position - Nové pole.
 * @returns {GameState} - Nový stav, nebo tentýž, pokud sídlo přesunout nelze.
 */
export function moveSettlement(
  state: GameState,
  settlementId: string,
  position: HexCoord
): GameState {
  const { map } = state;
  const settlement = findSettlement(state, settlementId);
  if (!map || !settlement || getMoveBlocker(settlement, state.settlements)) return state;
  if (
    getPlacementBlocker(
      map,
      state.settlements,
      getTerritoryRadius(state.age),
      position,
      settlementId,
      state.banditCamps
    )
  ) {
    return state;
  }
  return patchState(state, {
    settlements: settlement.vici?.length
      ? mapSettlement(state.settlements, settlementId, (s) => ({ ...s, vici: [] }))
      : state.settlements,
    map: {
      ...map,
      positions: { ...map.positions, [settlementId]: position },
      roads: map.roads.filter((r) => r.fromId !== settlementId && r.toId !== settlementId),
    },
  });
}

/**
 * Zaplatí a zahájí stavbu cesty mezi dvěma sídly, nebo vylepšení té stávající o úroveň.
 * @param {GameState} state - Aktuální stav hry.
 * @param {string} fromId - Výchozí sídlo.
 * @param {string} toId - Cílové sídlo.
 * @returns {GameState} - Nový stav, nebo tentýž, pokud cestu stavět nelze.
 */
export function buildRoad(state: GameState, fromId: string, toId: string): GameState {
  const { map } = state;
  if (!map || fromId === toId || !map.positions[fromId] || !map.positions[toId]) return state;
  const offer = getRoadOffer(map, state.age, fromId, toId);
  const { road, path, targetLevel, cost, duration } = offer;
  if (!path || targetLevel === null || getRoadBlocker(state, offer)) return state;

  const construction = { targetLevel, startedAt: new Date().toISOString(), duration };
  const roads: MapRoad[] = road
    ? map.roads.map((r) => (r === road ? { ...r, construction } : r))
    : [...map.roads, { id: crypto.randomUUID(), fromId, toId, path, level: 0, construction }];
  return patchState(state, {
    resources: subtractResources(state.resources, cost),
    map: { ...map, roads },
  });
}

// Dokončí cesty, kterým do okamžiku `now` (ms) uplynula doba stavby
export function completeRoads(state: GameState, now: number): GameState {
  const { map } = state;
  const isDone = ({ construction }: MapRoad) =>
    construction !== undefined &&
    now - new Date(construction.startedAt).getTime() >= construction.duration * 1000;
  if (!map?.roads.some(isDone)) return state;
  return patchState(state, {
    map: {
      ...map,
      roads: map.roads.map((road) => {
        if (!road.construction || !isDone(road)) return road;
        const { construction, ...rest } = road;
        return { ...rest, level: construction.targetLevel };
      }),
    },
  });
}
