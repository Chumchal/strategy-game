import { EXPLORATION, FIND_MULTIPLIERS, FINDS } from "@/config/exploration";
import type { FindConfig } from "@/config/exploration";
import type {
  ExplorationState,
  GameState,
  HexCoord,
  MapState,
  ResourceAmounts,
} from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { getBuildingName } from "@/features/buildings/utils/configUtils";
import { canAfford } from "@/features/buildings/utils/requirementUtils";
import { getHexDistance, getHexRadius, hexKey, isSameHex } from "@/features/map/utils/hexUtils";
import { getTerrain, hashNumber } from "@/features/map/utils/terrainUtils";
import { getTerritoryRadius, isInTerritory } from "@/features/map/utils/territoryUtils";

// Posun seedu, aby nálezy nezávisely na terénu ani na nalezištích pro vici
const FIND_SALT = 47;

export const EMPTY_EXPLORATION: ExplorationState = { explored: [] };

export type HexFind = Pick<FindConfig, "label" | "text" | "reward">;

/**
 * Nález na poli. Počítá se ze seedu mapy, takže ho opakované načtení hry nezmění.
 * @param {number} seed - Seed mapy.
 * @param {HexCoord} coord - Prozkoumané pole.
 * @returns {HexFind} - Nález s odměnou upravenou podle vzdálenosti od středu mapy.
 */
export function getFind(seed: number, coord: HexCoord): HexFind {
  const terrain = getTerrain(seed, coord);
  const options = FINDS.filter(({ weights }) => weights[terrain]);
  const total = options.reduce((sum, { weights }) => sum + (weights[terrain] ?? 0), 0);
  let roll = hashNumber(seed + FIND_SALT, coord.q, coord.r) * total;
  const find =
    options.find(({ weights }) => {
      roll -= weights[terrain] ?? 0;
      return roll < 0;
    }) ?? options[0];

  const radius = getHexRadius(coord);
  const multiplier = FIND_MULTIPLIERS.find(({ maxRadius }) => radius <= maxRadius)?.multiplier ?? 1;
  const reward: ResourceAmounts = {};
  for (const [key, amount] of getResourceEntries(find.reward)) reward[key] = amount * multiplier;
  return { label: find.label, text: find.text, reward };
}

export function isExplored(exploration: ExplorationState | undefined, coord: HexCoord): boolean {
  return exploration?.explored.includes(hexKey(coord)) ?? false;
}

// Sekundy reálného času na průzkum pole; rozhoduje nejbližší sídlo
export function getExplorationDuration(map: MapState, coord: HexCoord): number {
  const distances = Object.values(map.positions).map((home) => getHexDistance(home, coord));
  return EXPLORATION.baseSeconds + EXPLORATION.secondsPerHex * Math.min(...distances);
}

// Důvod, proč na pole teď nelze vyslat zvědy, jinak null
export function getExplorationBlocker(state: GameState, coord: HexCoord): string | null {
  const { map, exploration, age, resources, settlements } = state;
  const { requiredBuilding, cost } = EXPLORATION;
  if (!map) return "Mapa není k dispozici";
  if (!isInTerritory(coord, getTerritoryRadius(age))) return "Pole leží za hranicí říše";
  if (Object.values(map.positions).some((home) => isSameHex(home, coord))) {
    return "Na poli stojí sídlo";
  }
  if (isExplored(exploration, coord)) return "Pole už je prozkoumané";
  if (!settlements.some((s) => s.buildings.some((b) => b.buildingKey === requiredBuilding))) {
    return `Vyžaduje: ${getBuildingName(requiredBuilding)}`;
  }
  if (exploration?.party) return "Zvědové už jsou na cestě";
  return canAfford(resources, cost) ? null : "Nedostatek surovin";
}

export function isExplorationFinished({ party }: ExplorationState, now: number): boolean {
  return party !== undefined && now - new Date(party.startedAt).getTime() >= party.duration * 1000;
}

// Podíl hotového průzkumu 0–1
export function getExplorationProgress({ party }: ExplorationState): number {
  if (!party) return 0;
  const elapsed = (Date.now() - new Date(party.startedAt).getTime()) / 1000;
  return Math.max(0, Math.min(1, elapsed / party.duration));
}
