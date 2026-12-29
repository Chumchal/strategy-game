import { ROAD_LEVELS, TRAVEL } from "@/config/map";
import type { HexCoord, MapRoad, MapState } from "@/core/types/game";
import { getHexRadius, hexKey, hexToPoint } from "./hexUtils";
import type { Point } from "./hexUtils";
import { findPath } from "./pathUtils";
import { getTerrainConfig } from "./terrainUtils";

// Klíč úseku mezi sousedními poli, stejný pro oba směry
export function getStepKey(a: HexCoord, b: HexCoord): string {
  return [hexKey(a), hexKey(b)].sort().join("|");
}

// Úseky cesty jako dvojice sousedních polí
export function getPathSteps(path: HexCoord[]): [HexCoord, HexCoord][] {
  return path.slice(1).map((coord, i) => [path[i], coord]);
}

// Nejvyšší dokončená úroveň cesty na každém úseku mapy
export function getStepLevels(roads: MapRoad[]): Map<string, number> {
  const levels = new Map<string, number>();
  for (const road of roads) {
    if (road.level === 0) continue;
    for (const [a, b] of getPathSteps(road.path)) {
      const key = getStepKey(a, b);
      levels.set(key, Math.max(levels.get(key) ?? 0, road.level));
    }
  }
  return levels;
}

export interface TravelRoute {
  path: HexCoord[];
  // Herní sekundy bez zkrácení budovami v sídlech
  seconds: number;
}

/**
 * Nejrychlejší trasa mezi dvěma poli. Cesty nahrazují násobič terénu a využijí se, i když
 * patří jiným sídlům.
 * @param {MapState} map - Mapa s terénem a cestami.
 * @param {HexCoord} from - Výchozí pole.
 * @param {HexCoord} to - Cílové pole.
 * @returns {TravelRoute} - Trasa a doba cesty.
 */
export function getTravelRoute(map: MapState, from: HexCoord, to: HexCoord): TravelRoute {
  const levels = getStepLevels(map.roads);
  // Trasa se od středu nevzdálí víc než její konce, ledaže tam vede cesta
  const limit = Math.max(
    getHexRadius(from),
    getHexRadius(to),
    ...map.roads.flatMap((road) => road.path.map(getHexRadius))
  );
  const route = findPath(from, to, (a, b) => {
    if (getHexRadius(b) > limit) return null;
    const level = levels.get(getStepKey(a, b));
    if (level) return ROAD_LEVELS[level - 1].travelCost;
    return (
      (getTerrainConfig(map.seed, a).travelCost + getTerrainConfig(map.seed, b).travelCost) / 2
    );
  });
  const seconds = (route?.cost ?? Infinity) * TRAVEL.secondsPerHex;
  return {
    path: route?.path ?? [from, to],
    seconds: Math.round(Math.min(TRAVEL.maxSeconds, Math.max(TRAVEL.minSeconds, seconds))),
  };
}

// Trasa mezi dvěma sídly; null, když některé na mapě chybí
export function getSettlementRoute(
  map: MapState,
  fromId: string,
  toId: string
): TravelRoute | null {
  const from = map.positions[fromId];
  const to = map.positions[toId];
  return from && to ? getTravelRoute(map, from, to) : null;
}

// Bod na trase v daném podílu její délky (0–1)
export function getPointOnPath(path: HexCoord[], share: number): Point {
  if (path.length < 2) return hexToPoint(path[0]);
  const position = Math.min(1, Math.max(0, share)) * (path.length - 1);
  const index = Math.min(Math.floor(position), path.length - 2);
  const a = hexToPoint(path[index]);
  const b = hexToPoint(path[index + 1]);
  const t = position - index;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

// Postava na cestě do sídla: kolik herních sekund zbývá, odkud vyrazila a jak dlouhá cesta je
export interface Traveller {
  secondsLeft: number;
  travelFrom?: HexCoord;
  travelTotal?: number;
}

export interface Journey {
  path: HexCoord[];
  // Uražený podíl cesty (0–1)
  share: number;
}

// Trasa postavy do cílového sídla; null, když necestuje
export function getJourney(
  map: MapState | undefined,
  targetId: string,
  { secondsLeft, travelFrom, travelTotal }: Traveller
): Journey | null {
  const target = map?.positions[targetId];
  if (!map || !target || secondsLeft <= 0 || !travelFrom) return null;
  return {
    path: getTravelRoute(map, travelFrom, target).path,
    share: 1 - secondsLeft / Math.max(1, travelTotal ?? secondsLeft),
  };
}

// Pole, na kterém postava právě je; na cestě nejbližší pole trasy
export function getTravellerPosition(
  map: MapState | undefined,
  targetId: string,
  traveller: Traveller
): HexCoord | null {
  const journey = getJourney(map, targetId, traveller);
  if (journey) return journey.path[Math.round(journey.share * (journey.path.length - 1))];
  return map?.positions[targetId] ?? null;
}
