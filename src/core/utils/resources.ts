import type { ResourceAmounts, ResourceKey, Resources } from "@/core/types/game";

export function getResourceEntries(amounts: ResourceAmounts): [ResourceKey, number][] {
  return Object.entries(amounts) as [ResourceKey, number][];
}

export function addResources(resources: Resources, amounts: ResourceAmounts): Resources {
  const result = { ...resources };
  for (const [key, amount] of getResourceEntries(amounts)) {
    result[key] = (result[key] ?? 0) + (amount ?? 0);
  }
  return result;
}

export function subtractResources(resources: Resources, amounts: ResourceAmounts): Resources {
  const result = { ...resources };
  for (const [key, amount] of getResourceEntries(amounts)) {
    result[key] = (result[key] ?? 0) - (amount ?? 0);
  }
  return result;
}
