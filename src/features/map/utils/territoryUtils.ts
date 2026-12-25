import { NEIGHBORS, TERRITORY } from "@/config/map";
import type { NeighborConfig, NeighborKind } from "@/config/map";
import type { HexCoord, PlayerAge } from "@/core/types/game";
import {
  addHex,
  getHexCorner,
  getHexRadius,
  getHexRing,
  HEX_DIRECTIONS,
  hexToPoint,
} from "./hexUtils";
import type { Point } from "./hexUtils";

export function getTerritoryRadius(rank: PlayerAge): number {
  return TERRITORY.radiusByRank[rank];
}

export function isInTerritory(coord: HexCoord, radius: number): boolean {
  return getHexRadius(coord) <= radius;
}

// Soused, kterému patří pole za hranicí; rozhoduje směr od středu mapy, první soused je na severu
export function getNeighbor(coord: HexCoord): NeighborConfig {
  const { x, y } = hexToPoint(coord);
  const sector = (2 * Math.PI) / NEIGHBORS.length;
  const fromNorth = Math.atan2(x, -y);
  const index = Math.round(fromNorth / sector);
  return NEIGHBORS[(index + NEIGHBORS.length) % NEIGHBORS.length];
}

// Hrana na hranici říše mezi vlastním a cizím polem
export interface BorderEdge {
  from: Point;
  to: Point;
  kind: NeighborKind;
}

// Hranice říše jako souvislá řada hran po směru hodinových ručiček od jihu
export function getBorderEdges(radius: number): BorderEdge[] {
  const edges = getHexRing(radius).flatMap((coord) =>
    HEX_DIRECTIONS.flatMap((direction, i) => {
      const outside = addHex(coord, direction);
      if (isInTerritory(outside, radius)) return [];
      return {
        from: getHexCorner(coord, i),
        to: getHexCorner(coord, i + 1),
        kind: getNeighbor(outside).kind,
      };
    })
  );
  const angle = ({ from, to }: BorderEdge) => Math.atan2(from.x + to.x, -(from.y + to.y));
  return edges.sort((a, b) => angle(a) - angle(b));
}
