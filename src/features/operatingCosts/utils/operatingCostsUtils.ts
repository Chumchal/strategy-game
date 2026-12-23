import { getBuildingConfig } from "@/features/buildings/utils/buildingUtils";
import type { ResourceAmounts, Settlement } from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";

/**
 * Vrátí provozní náklady budovy na daném levelu.
 * Prochází levely 1..currentLevel a poslední nalezený operatingCost přepíše předchozí.
 * Pokud žádný level nemá cost, vrátí root-level operatingCost budovy.
 */
export function getOperatingCostForBuilding(buildingKey: string, level: number): ResourceAmounts {
  const config = getBuildingConfig(buildingKey);
  if (!config) return {};

  let result: ResourceAmounts | undefined = config.operatingCost;

  for (let l = 1; l <= level; l++) {
    const levelCfg = config.levels.find((lc) => lc.level === l);
    if (levelCfg?.operatingCost) {
      result = levelCfg.operatingCost;
    }
  }

  return result ?? {};
}

// Sečte provozní náklady nepozastavených budov ve všech sídlech (za minutu)
export function getTotalOperatingCosts(settlements: Settlement[]): ResourceAmounts {
  const totals: ResourceAmounts = {};
  for (const building of settlements.flatMap((s) => s.buildings)) {
    if (building.paused) continue;
    const cost = getOperatingCostForBuilding(building.buildingKey, building.level);
    for (const [key, value] of getResourceEntries(cost)) {
      totals[key] = (totals[key] ?? 0) + value;
    }
  }
  return totals;
}
