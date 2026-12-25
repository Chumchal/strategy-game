import type {
  Age,
  Population,
  PopulationClass,
  ResourceAmounts,
  Resources,
  Settlement,
  SettlementBuilding,
} from "@/core/types/game";
import { POPULATION_CLASSES } from "@/core/utils/population";
import { getResourceEntries } from "@/core/utils/resources";
import { countMatchingBuildings, getBuildingName } from "@/features/buildings/utils/buildingUtils";
import { countVici } from "@/features/vici/utils/vicusBonusUtils";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import type { BuildingConditions, ConditionDetail, ConditionResult, ViciCondition } from "../types";

function createCondition(label: string, current: number, required: number): ConditionDetail {
  return { label, current, required, met: current >= required };
}

export function toConditionResult(details: ConditionDetail[]): ConditionResult {
  return { met: details.every((d) => d.met), details };
}

export function getResourceConditions(
  required: ResourceAmounts | undefined,
  resources: Resources
): ConditionDetail[] {
  return getResourceEntries(required ?? {}).map(([key, amount]) =>
    createCondition(RESOURCE_LABELS[key], resources[key] ?? 0, amount)
  );
}

export function getPopulationConditions(
  required: Partial<Population> | undefined,
  population: Population,
  labels: Record<PopulationClass, string>
): ConditionDetail[] {
  return POPULATION_CLASSES.flatMap((cls) => {
    const amount = required?.[cls];
    return amount === undefined ? [] : [createCondition(labels[cls], population[cls], amount)];
  });
}

export function getBuildingConditions(
  required: BuildingConditions | undefined,
  buildings: SettlementBuilding[]
): ConditionDetail[] {
  return Object.entries(required ?? {}).map(([key, { count, minLevel = 1 }]) => {
    const name = getBuildingName(key);
    const label = minLevel > 1 ? `${name} (úr. ${minLevel}+)` : name;
    return createCondition(label, countMatchingBuildings(buildings, key, minLevel), count);
  });
}

export function getViciConditions(
  required: ViciCondition | undefined,
  settlements: Settlement[],
  label: string
): ConditionDetail[] {
  if (!required) return [];
  const { count, minLevel = 1 } = required;
  const fullLabel = minLevel > 1 ? `${label} (úr. ${minLevel}+)` : label;
  return [createCondition(fullLabel, countVici(settlements, minLevel), count)];
}

export function getAgeCountConditions(
  required: Partial<Record<Age, number>> | undefined,
  getLabel: (age: Age) => string,
  getCount: (age: Age) => number
): ConditionDetail[] {
  return (Object.entries(required ?? {}) as [Age, number][]).map(([age, count]) =>
    createCondition(getLabel(age), getCount(age), count)
  );
}
