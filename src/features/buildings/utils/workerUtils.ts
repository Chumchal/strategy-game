import type { Construction, Settlement } from "@/core/types/game";
import {
  POPULATION_CLASSES,
  EMPTY_POPULATION,
  mapPopulation,
  subtractPopulation,
  sumPopulations,
} from "@/core/utils/population";
import type { BuildingConfigEntry, WorkerRequirement } from "../types";
import { getBuildingConfig } from "./configUtils";

// Platí požadavek z nejvyšší dosažené úrovně, která ho uvádí, jinak z kořene konfigurace
export function getEffectiveBuildingWorkers(
  config: BuildingConfigEntry,
  level: number
): WorkerRequirement {
  const levelsDesc = [...config.levels].sort((a, b) => b.level - a.level);
  return levelsDesc.find((l) => l.level <= level && l.workers)?.workers ?? config.workers;
}

// Pracovníci, které je nutné přidat při vylepšení z dané úrovně na další
export function getExtraUpgradeWorkers(
  config: BuildingConfigEntry,
  currentLevel: number
): WorkerRequirement {
  const current = getEffectiveBuildingWorkers(config, currentLevel);
  const next = getEffectiveBuildingWorkers(config, currentLevel + 1);
  return mapPopulation((cls) => Math.max(0, next[cls] - current[cls]));
}

export function getSettlementEmployedWorkers(settlement: Settlement): WorkerRequirement {
  return sumPopulations(
    settlement.buildings.map((building) => {
      const config = getBuildingConfig(building.buildingKey);
      if (!config || building.paused) return EMPTY_POPULATION;
      return getEffectiveBuildingWorkers(config, building.level);
    })
  );
}

export function getConstructionReservedWorkers(
  settlement: Settlement,
  constructions: Construction[]
): WorkerRequirement {
  return sumPopulations(
    constructions
      .filter((c) => c.settlementId === settlement.id)
      .map((c) => {
        const config = getBuildingConfig(c.buildingKey);
        if (!config) return EMPTY_POPULATION;
        if (c.type === "build") return getEffectiveBuildingWorkers(config, 1);
        // Oprava nepotřebuje pracovníky navíc
        if (c.type === "repair") return EMPTY_POPULATION;
        const instance = settlement.buildings.find((b) => b.id === c.buildingInstanceId);
        return instance ? getExtraUpgradeWorkers(config, instance.level) : EMPTY_POPULATION;
      })
  );
}

export function getAvailableWorkers(
  settlement: Settlement,
  constructions: Construction[] = []
): WorkerRequirement {
  const employed = getSettlementEmployedWorkers(settlement);
  const reserved = getConstructionReservedWorkers(settlement, constructions);
  return subtractPopulation(subtractPopulation(settlement.population, employed), reserved);
}

export function hasEnoughWorkers(available: WorkerRequirement, needed: WorkerRequirement): boolean {
  return POPULATION_CLASSES.every((cls) => available[cls] >= needed[cls]);
}
