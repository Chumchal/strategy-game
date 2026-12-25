import { MAX_ROAD_CONSTRUCTIONS, ROAD_LEVELS } from "@/config/map";
import { PLAYER_AGE_ORDER } from "@/core/types/game";
import type {
  GameState,
  HexCoord,
  MapRoad,
  MapState,
  PlayerAge,
  ResourceAmounts,
} from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { canAfford } from "@/features/buildings/utils/requirementUtils";
import { findPath } from "./pathUtils";
import { getTerrainConfig } from "./terrainUtils";
import { getTerritoryRadius, isInTerritory } from "./territoryUtils";
import { getPathSteps, getSettlementRoute, getStepKey, getStepLevels } from "./travelUtils";

// Úsek s hotovou cestou je při plánování skoro zadarmo, aby se nové cesty napojovaly
const EXISTING_ROAD_STEP = 0.05;

export function findRoad(map: MapState, idA: string, idB: string): MapRoad | undefined {
  return map.roads.find(
    (r) => (r.fromId === idA && r.toId === idB) || (r.fromId === idB && r.toId === idA)
  );
}

// Násobič ceny úseku podle terénu na obou koncích; null = cesta tudy nevede
function getStepRoadCost(map: MapState, a: HexCoord, b: HexCoord): number | null {
  const costA = getTerrainConfig(map.seed, a).roadCost;
  const costB = getTerrainConfig(map.seed, b).roadCost;
  return costA === null || costB === null ? null : (costA + costB) / 2;
}

// Nabídka stavby nebo vylepšení cesty mezi dvěma sídly
export interface RoadOffer {
  fromId: string;
  toId: string;
  // Stávající cesta; chybí u nové stavby
  road?: MapRoad;
  // Úroveň po dokončení; null = cesta už má nejvyšší úroveň
  targetLevel: number | null;
  // Trasa; null = souš mezi sídly nevede
  path: HexCoord[] | null;
  cost: ResourceAmounts;
  // Sekundy reálného času
  duration: number;
  // Herní sekundy cesty mezi sídly teď a po dokončení
  travelNow: number;
  travelAfter: number;
}

/**
 * Spočítá trasu, cenu a přínos cesty mezi dvěma sídly. Platí se jen úseky, které cestu
 * cílové úrovně ještě nemají.
 * @param {MapState} map - Mapa s terénem a cestami.
 * @param {PlayerAge} rank - Hodnost hráče; cesta nevede za hranici říše.
 * @param {string} fromId - Výchozí sídlo.
 * @param {string} toId - Cílové sídlo.
 * @returns {RoadOffer} - Nabídka; zda ji lze využít, určuje `getRoadBlocker`.
 */
export function getRoadOffer(
  map: MapState,
  rank: PlayerAge,
  fromId: string,
  toId: string
): RoadOffer {
  const road = findRoad(map, fromId, toId);
  const levels = getStepLevels(map.roads);
  const radius = getTerritoryRadius(rank);
  const from = map.positions[fromId];
  const to = map.positions[toId];
  const path =
    road?.path ??
    findPath(from, to, (a, b) => {
      if (!isInTerritory(b, radius)) return null;
      const cost = getStepRoadCost(map, a, b);
      return cost !== null && levels.has(getStepKey(a, b)) ? EXISTING_ROAD_STEP : cost;
    })?.path ??
    null;

  const nextLevel = (road?.level ?? 0) + 1;
  const targetLevel = nextLevel <= ROAD_LEVELS.length ? nextLevel : null;
  const travelNow = getSettlementRoute(map, fromId, toId)?.seconds ?? 0;
  const base = { fromId, toId, road, targetLevel, path, travelNow };
  if (!path || targetLevel === null) {
    return { ...base, cost: {}, duration: 0, travelAfter: travelNow };
  }

  const length = getPathSteps(path).reduce((sum, [a, b]) => {
    const built = levels.get(getStepKey(a, b)) ?? 0;
    return built >= targetLevel ? sum : sum + (getStepRoadCost(map, a, b) ?? 0);
  }, 0);
  const config = ROAD_LEVELS[targetLevel - 1];
  const finished: MapRoad = { id: "preview", fromId, toId, path, level: targetLevel };
  return {
    ...base,
    cost: Object.fromEntries(
      getResourceEntries(config.costPerHex)
        .map(([key, amount]) => [key, Math.round(amount * length)] as const)
        .filter(([, amount]) => amount > 0)
    ),
    duration: Math.max(1, Math.round(config.secondsPerHex * length)),
    travelAfter:
      getSettlementRoute({ ...map, roads: [...map.roads, finished] }, fromId, toId)?.seconds ??
      travelNow,
  };
}

// Důvod, proč cestu z nabídky teď nelze stavět ani vylepšit, jinak null
export function getRoadBlocker(state: GameState, offer: RoadOffer): string | null {
  const { road, targetLevel, path, cost } = offer;
  if (!path) return "Po souši mezi sídly cesta nevede";
  if (road?.construction) return "Cesta se právě staví";
  if (targetLevel === null) return "Cesta má nejvyšší úroveň";
  const { minRank } = ROAD_LEVELS[targetLevel - 1];
  if (PLAYER_AGE_ORDER.indexOf(state.age) < PLAYER_AGE_ORDER.indexOf(minRank)) {
    return `Vyžaduje hodnost ${minRank}`;
  }
  const active = state.map?.roads.filter((r) => r.construction).length ?? 0;
  const max = MAX_ROAD_CONSTRUCTIONS[state.age];
  if (active >= max) return `Naráz lze stavět nejvýš ${max} (podle hodnosti)`;
  if (!canAfford(state.resources, cost)) return "Nedostatek surovin";
  return null;
}

// Podíl hotové stavby 0–1
export function getRoadProgress(road: MapRoad): number {
  if (!road.construction) return 1;
  const { startedAt, duration } = road.construction;
  return Math.min(1, (Date.now() - new Date(startedAt).getTime()) / 1000 / duration);
}
