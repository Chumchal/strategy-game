import { TERRAIN_NOISE, TERRAINS } from "@/config/map";
import type { TerrainConfig, TerrainKey } from "@/config/map";
import type { HexCoord } from "@/core/types/game";
import { getHexRadius } from "./hexUtils";

// Hash textu na celé číslo, zdroj seedu mapy
export function hashText(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  }
  return hash >>> 0;
}

// Pseudonáhodné číslo 0–1 pro bod mřížky
export function hashNumber(seed: number, x: number, y: number): number {
  let hash = seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  hash = Math.imul(hash ^ (hash >>> 15), 2246822519);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}

// Pseudonáhodné pořadí, které je pro stejný seed a kolo vždy stejné
export function shuffleBySeed<T>(items: T[], seed: number, round: number): T[] {
  return items
    .map((item, i) => ({ item, order: hashNumber(seed, round, i) }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}

// Plynulý šum 0–1: hodnoty rohů mřížky s vyhlazeným přechodem mezi nimi
function getNoise(seed: number, x: number, y: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const tx = smooth(x - x0);
  const ty = smooth(y - y0);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  return mix(
    mix(hashNumber(seed, x0, y0), hashNumber(seed, x0 + 1, y0), tx),
    mix(hashNumber(seed, x0, y0 + 1), hashNumber(seed, x0 + 1, y0 + 1), tx),
    ty
  );
}

/**
 * Terén pole. Počítá se vždy znovu ze seedu, takže se neukládá a mapa může libovolně růst.
 * @param {number} seed - Seed mapy uložený ve stavu hry.
 * @param {HexCoord} coord - Souřadnice pole.
 * @returns {TerrainKey} - Druh terénu.
 */
export function getTerrain(seed: number, coord: HexCoord): TerrainKey {
  if (getHexRadius(coord) <= TERRAIN_NOISE.plainRadius) return "plain";
  const x = (coord.q + coord.r / 2) / TERRAIN_NOISE.scale;
  const y = coord.r / TERRAIN_NOISE.scale;
  const height = getNoise(seed, x, y);
  if (height < TERRAIN_NOISE.waterBelow) return "water";
  if (height > TERRAIN_NOISE.mountainsAbove) return "mountains";
  if (height > TERRAIN_NOISE.hillsAbove) return "hills";
  return getNoise(seed + 1, x, y) > TERRAIN_NOISE.forestAbove ? "forest" : "plain";
}

export function getTerrainConfig(seed: number, coord: HexCoord): TerrainConfig {
  return TERRAINS[getTerrain(seed, coord)];
}
