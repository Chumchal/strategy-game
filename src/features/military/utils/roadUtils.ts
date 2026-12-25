import { ROADS } from "@/config/military";
import type { Settlement } from "@/core/types/game";
import { isBuildingActive } from "./armyUtils";

// Součet úrovní funkčních cest v sídle
export function getRoadLevels(settlement: Settlement): number {
  return settlement.buildings
    .filter((b) => b.buildingKey === ROADS.buildingKey && isBuildingActive(b))
    .reduce((sum, b) => sum + b.level, 0);
}

/**
 * Zkrácení výprav a přesunů ze sídla díky jeho cestám.
 * @param {Settlement} settlement - Sídlo, ze kterého se vyráží.
 * @returns {number} - Podíl zkrácení doby (0 až `ROADS.maxReduction`).
 */
export function getRoadReduction(settlement: Settlement): number {
  return Math.min(ROADS.maxReduction, getRoadLevels(settlement) * ROADS.reductionPerLevel);
}

// Zkrácení přesunu mezi dvěma sídly: průměr cest na obou koncích
export function getRouteReduction(from: Settlement, to: Settlement): number {
  return (getRoadReduction(from) + getRoadReduction(to)) / 2;
}
