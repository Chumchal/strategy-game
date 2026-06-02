import { getBuildingConfig } from "@/features/buildings/utils/buildingUtils";
import type { ResourceKey, Settlement } from "@/core/types/game";

/**
 * Vrátí provozní náklady budovy na daném levelu.
 * Prochází levely 1..currentLevel a poslední nalezený operatingCost přepíše předchozí.
 * Pokud žádný level nemá cost, vrátí root-level operatingCost budovy.
 */
export function getOperatingCostForBuilding(
  buildingKey: string,
  level: number
): Partial<Record<ResourceKey, number>> {
  const config = getBuildingConfig(buildingKey);
  if (!config) return {};

  let result: Partial<Record<ResourceKey, number>> | undefined = config.operatingCost;

  for (let l = 1; l <= level; l++) {
    const levelCfg = config.levels.find((lc) => lc.level === l);
    if (levelCfg?.operatingCost) {
      result = levelCfg.operatingCost;
    }
  }

  return result ?? {};
}

/**
 * Sečte provozní náklady všech budov v sídlu (za minutu).
 */
export function getSettlementOperatingCosts(
  settlement: Settlement
): Partial<Record<ResourceKey, number>> {
  const totals: Partial<Record<ResourceKey, number>> = {};
  for (const building of settlement.buildings) {
    if (building.paused) continue;
    const cost = getOperatingCostForBuilding(building.buildingKey, building.level);
    for (const [key, value] of Object.entries(cost) as [ResourceKey, number][]) {
      totals[key] = (totals[key] ?? 0) + value;
    }
  }
  return totals;
}
