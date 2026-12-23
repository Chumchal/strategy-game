import type { Construction, GridId, SettlementBuilding } from "@/core/types/game";
import { getBuildingConfig } from "@/features/buildings/utils/configUtils";
import type { IGridConfig } from "@/features/grids/types";

const DEFAULT_GRID_ID: GridId = "main";

export function isBuildingAllowedInGrid(buildingKey: string, gridId: GridId): boolean {
  const allowedGrids = getBuildingConfig(buildingKey)?.allowedGrids ?? [DEFAULT_GRID_ID];
  return allowedGrids.includes(gridId);
}

// Budova smí do této mřížky i na konkrétní buňku
export function canPlaceBuildingOnCell(
  buildingKey: string,
  gridConfig: IGridConfig,
  cell: number
): boolean {
  const config = getBuildingConfig(buildingKey);
  return (
    config !== null &&
    gridConfig.isBuildingAllowedOnCell(buildingKey, config.category, cell) &&
    isBuildingAllowedInGrid(buildingKey, gridConfig.gridId)
  );
}

// Budovy nebo stavby umístěné v dané mřížce podle čísla buňky
export function mapByGridPosition<T extends SettlementBuilding | Construction>(
  items: T[],
  gridId: GridId
): Map<number, T> {
  const byPosition = new Map<number, T>();
  for (const item of items) {
    if ((item.gridId ?? DEFAULT_GRID_ID) === gridId && item.gridPosition !== undefined) {
      byPosition.set(item.gridPosition, item);
    }
  }
  return byPosition;
}

// Čísla zobrazených buněk; číslují se podle plné šířky mřížky, i když je zobrazená užší
export function getVisibleCells(cols: number, rows: number, maxCols: number): number[] {
  return Array.from(
    { length: rows * cols },
    (_, i) => Math.floor(i / cols) * maxCols + (i % cols) + 1
  );
}
