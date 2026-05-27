import { getBuildingConfig } from "@/features/buildings/utils/buildingUtils";
import type { GridId } from "@/core/types/game";

export function getAllowedGrids(buildingKey: string): GridId[] {
  const config = getBuildingConfig(buildingKey);
  if (!config) return ["main"];
  return (config.allowedGrids as GridId[] | undefined) ?? ["main"];
}

export function isBuildingAllowedInGrid(buildingKey: string, gridId: GridId): boolean {
  return getAllowedGrids(buildingKey).includes(gridId);
}
