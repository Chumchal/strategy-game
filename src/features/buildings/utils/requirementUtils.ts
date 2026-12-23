import { PLAYER_AGE_ORDER } from "@/core/types/game";
import type { PlayerAge, ResourceAmounts, Resources, SettlementBuilding } from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import type { BuildingRequires, SettlementBuildingRequirement } from "../types";

export function canAfford(resources: Resources, cost: ResourceAmounts): boolean {
  return getResourceEntries(cost).every(([key, amount]) => (resources[key] ?? 0) >= (amount ?? 0));
}

// Bez požadavku nebo bez známé hodnosti hráče je podmínka považována za splněnou
export function isPlayerAgeReached(required?: PlayerAge, playerAge?: PlayerAge): boolean {
  if (!required || playerAge === undefined) return true;
  return PLAYER_AGE_ORDER.indexOf(playerAge) >= PLAYER_AGE_ORDER.indexOf(required);
}

export function checkBuildingRequires(
  requires: BuildingRequires | undefined,
  buildings: SettlementBuilding[]
): boolean {
  if (!requires || requires.length === 0) return true;
  const builtKeys = new Set(buildings.map((b) => b.buildingKey));
  return requires.every((item) =>
    Array.isArray(item) ? item.some((key) => builtKeys.has(key)) : builtKeys.has(item)
  );
}

export function countMatchingBuildings(
  buildings: SettlementBuilding[],
  buildingKey: string,
  minLevel = 1
): number {
  return buildings.filter((b) => b.buildingKey === buildingKey && b.level >= minLevel).length;
}

export function checkSettlementBuildingRequires(
  settlementRequires: SettlementBuildingRequirement[] | undefined,
  buildings: SettlementBuilding[]
): boolean {
  return (settlementRequires ?? []).every(
    ({ buildingKey, minCount = 1, minLevel = 1 }) =>
      countMatchingBuildings(buildings, buildingKey, minLevel) >= minCount
  );
}
