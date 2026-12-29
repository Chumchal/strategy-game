import { getBuildingConfig } from "@/features/buildings/utils/buildingUtils";
import type { Architect, ResourceAmounts, Settlement } from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { getArmyUpkeep } from "@/features/military/utils/armyUtils";
import { getLegateSalary } from "@/features/military/utils/legateUtils";
import { getStaffSalaries } from "@/features/townHall/utils/townHallUtils";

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

// Sečte provozní náklady nepozastavených budov, žold vojska a platy správců, architekta i legáta (za minutu)
export function getTotalOperatingCosts(
  settlements: Settlement[],
  architect?: Architect
): ResourceAmounts {
  const totals: ResourceAmounts = {};
  const add = (amounts: ResourceAmounts) => {
    for (const [key, value] of getResourceEntries(amounts)) {
      totals[key] = (totals[key] ?? 0) + (value ?? 0);
    }
  };
  for (const settlement of settlements) {
    for (const building of settlement.buildings) {
      if (!building.paused) add(getOperatingCostForBuilding(building.buildingKey, building.level));
    }
    add(getArmyUpkeep(settlement));
  }
  add(getStaffSalaries(settlements, architect));
  add(getLegateSalary(settlements));
  return totals;
}
