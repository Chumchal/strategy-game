import type { Age, GridId } from "@/core/types/game";
import type { BuildingCategory } from "@/features/buildings/types";

export type { GridId };

export type GridCellRule = {
  allowedCategories?: BuildingCategory[];
  allowedBuildings?: string[];
};

export type GridMerge = {
  primaryCell: number;
  colSpan: number;
  rowSpan: number;
};

export type GridSizeConfig = { cols: number; rows: number };

export interface IGridConfig {
  gridId: GridId;
  getGridSize(age: Age): GridSizeConfig;
  getGridMaxCols(): number;
  getGridMerges(): GridMerge[];
  getAbsorbedCells(): Set<number>;
  getCellRule(cell: number): GridCellRule | null;
  isBuildingAllowedOnCell(buildingKey: string, category: BuildingCategory, cell: number): boolean;
}
