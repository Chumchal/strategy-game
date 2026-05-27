import type { Age, GridId } from "@/core/types/game";
import type { BuildingCategory } from "@/features/buildings/utils/buildingUtils";
import type { GridCellRule, GridMerge, GridSizeConfig } from "@/config/buildings/grid";

export type { GridId };

export interface IGridConfig {
  gridId: GridId;
  getGridSize(age: Age): GridSizeConfig;
  getGridMaxCols(): number;
  getGridMerges(): GridMerge[];
  getAbsorbedCells(): Set<number>;
  getCellRule(cell: number): GridCellRule | null;
  isBuildingAllowedOnCell(buildingKey: string, category: BuildingCategory, cell: number): boolean;
}
