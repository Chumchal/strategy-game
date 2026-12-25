import { LIMES, MAP_THREATS } from "@/config/map";
import type { HexCoord, MapState, Settlement, ThreatKind } from "@/core/types/game";
import { isBuildingActive } from "@/features/military/utils/armyUtils";
import { getHexDistance, getHexesWithin, getHexRing } from "./hexUtils";
import { hashNumber, hashText } from "./terrainUtils";
import { getBorderEdges, getNeighbor } from "./territoryUtils";
import type { BorderEdge } from "./territoryUtils";

// Nejbližší pole barbarského území hned za hranicí
function getNearestBarbarianHex(coord: HexCoord, radius: number): HexCoord {
  return getHexRing(radius + 1)
    .filter((c) => getNeighbor(c).kind === "barbarian")
    .reduce((a, b) => (getHexDistance(coord, b) < getHexDistance(coord, a) ? b : a));
}

/**
 * Místo, odkud útok na mapě přichází. Neukládá se, ale po dobu útoku se nemění.
 * @param {MapState} map - Mapa s polohami sídel.
 * @param {number} radius - Poloměr území říše.
 * @param {Settlement} settlement - Napadené sídlo.
 * @param {ThreatKind} kind - Druh hrozby.
 * @returns {HexCoord | null} - Výchozí pole; null u povstání, které vzniká přímo v sídle.
 */
export function getThreatOrigin(
  map: MapState,
  radius: number,
  settlement: Settlement,
  kind: ThreatKind
): HexCoord | null {
  const target = map.positions[settlement.id];
  if (!target || kind === "revolt") return null;
  if (kind === "barbarians") return getNearestBarbarianHex(target, radius);

  const nearby = getHexesWithin(radius).filter(
    (c) => getHexDistance(c, target) === Math.min(MAP_THREATS.banditDistance, radius)
  );
  const roll = hashNumber(hashText(settlement.id), settlement.military.attacks, map.seed);
  return nearby[Math.floor(roll * nearby.length)] ?? null;
}

// Jak často si barbaři sídlo vyberou; 1 = ve vnitrozemí, nejvíc přímo u jejich hranice
export function getBarbarianWeight(coord: HexCoord, radius: number): number {
  const distance = getHexDistance(coord, getNearestBarbarianHex(coord, radius));
  const { borderRange, borderWeight } = MAP_THREATS;
  const closeness = Math.max(0, 1 - (distance - 1) / (borderRange - 1));
  return 1 + (borderWeight - 1) * closeness;
}

/**
 * Vylosuje cíl barbarského nájezdu; sídla blízko barbarské hranice mají větší šanci.
 * @param {Settlement[]} targets - Sídla, která lze napadnout; aspoň jedno.
 * @param {MapState} map - Mapa s polohami sídel.
 * @param {number} radius - Poloměr území říše.
 * @param {Function} rng - Zdroj náhody.
 * @returns {Settlement} - Napadené sídlo.
 */
export function pickBarbarianTarget(
  targets: Settlement[],
  map: MapState,
  radius: number,
  rng: () => number
): Settlement {
  const weights = targets.map((s) => {
    const position = map.positions[s.id];
    return position ? getBarbarianWeight(position, radius) : 1;
  });
  let roll = rng() * weights.reduce((sum, w) => sum + w, 0);
  return targets.find((_, i) => (roll -= weights[i]) < 0) ?? targets[targets.length - 1];
}

export interface LimesWall {
  level: number;
  // Pozastavený nebo poškozený val nefunguje
  active: boolean;
  edges: BorderEdge[];
}

// Hraniční val na mapě: nejsilnější val říše pokryje střední část barbarské hranice
export function getLimesWall(settlements: Settlement[], radius: number): LimesWall | null {
  const walls = settlements
    .flatMap((s) => s.buildings.filter((b) => b.buildingKey === LIMES.buildingKey))
    .map((b) => ({ level: b.level, active: isBuildingActive(b) }))
    .sort((a, b) => Number(b.active) - Number(a.active) || b.level - a.level);
  const wall = walls[0];
  if (!wall) return null;

  const border = getBorderEdges(radius).filter((edge) => edge.kind === "barbarian");
  const coverage = LIMES.coverageByLevel[wall.level - 1] ?? 1;
  const count = Math.round(border.length * coverage);
  const start = Math.floor((border.length - count) / 2);
  return { ...wall, edges: border.slice(start, start + count) };
}
