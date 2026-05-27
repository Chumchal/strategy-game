import type { BuildingCategory } from "@/features/buildings/utils/buildingUtils";
import type { Age } from "@/core/types/game";
import type { IGridConfig } from "@/features/grids/types";

export type GridCellRule = {
  allowedCategories?: BuildingCategory[];
  allowedBuildings?: string[];
};

export type GridMerge = {
  primaryCell: number;
  colSpan: number;
  rowSpan: number;
};

export const GRID_MAX_COLS = 15;
export const GRID_MAX_ROWS = 10;

/** @deprecated Použij GRID_MAX_COLS */
export const GRID_COLS = GRID_MAX_COLS;
export const GRID_TOTAL = GRID_MAX_COLS * GRID_MAX_ROWS;

export type GridSizeConfig = { cols: number; rows: number };

export const GRID_SIZE_CONFIG: { small: GridSizeConfig; medium: GridSizeConfig; large: GridSizeConfig } = {
  small:  { cols: 11, rows:  5 },
  medium: { cols: 15, rows:  7 },
  large:  { cols: 15, rows: 10 },
};

export function getGridSize(age: Age): GridSizeConfig {
  if (age === "Osada" || age === "Vesnice") return GRID_SIZE_CONFIG.small;
  if (age === "Město" || age === "Provincie") return GRID_SIZE_CONFIG.medium;
  return GRID_SIZE_CONFIG.large;
}

// Sparse mapa omezení buněk – buňky bez záznamu přijímají libovolnou budovu.
// Příklady:
//   1: { allowedCategories: ["public"] },
//   113: { allowedBuildings: ["radnice"] },
const gridConfig: Record<number, GridCellRule> = {
  54: { allowedBuildings: ["vila", "farma"] },
  74: { allowedBuildings: ["cityCenter"] }
};

export default gridConfig;

// Konfigurace sloučených buněk – primární buňka je top-left, span určuje rozměr oblasti.
// Sloučí buňky 8, 9, 23, 24 (2×2 oblast uprostřed horního okraje) 
// { primaryCell: 8, colSpan: 2, rowSpan: 2 }, 
const gridMerges: GridMerge[] = [
  { primaryCell: 12, colSpan: 4, rowSpan: 4 }, 
  { primaryCell: 54, colSpan: 2, rowSpan: 2 }, 
  { primaryCell: 74, colSpan: 2, rowSpan: 3 }, 
  { primaryCell: 119, colSpan: 2, rowSpan: 3 }, 
  // { primaryCell: 91, colSpan: 6, rowSpan: 1 }, 
];

export function getGridMerges(): GridMerge[] {
  return gridMerges;
}

export function getAbsorbedCells(): Set<number> {
  const absorbed = new Set<number>();
  for (const merge of gridMerges) {
    const row0 = Math.floor((merge.primaryCell - 1) / GRID_MAX_COLS);
    const col0 = (merge.primaryCell - 1) % GRID_MAX_COLS;
    for (let r = row0; r < row0 + merge.rowSpan; r++) {
      for (let c = col0; c < col0 + merge.colSpan; c++) {
        const cell = r * GRID_MAX_COLS + c + 1;
        if (cell !== merge.primaryCell) absorbed.add(cell);
      }
    }
  }
  return absorbed;
}

export function getMergeForPrimaryCell(cell: number): GridMerge | null {
  return gridMerges.find((m) => m.primaryCell === cell) ?? null;
}

export function getPrimaryForCell(cell: number): number {
  for (const merge of gridMerges) {
    const row0 = Math.floor((merge.primaryCell - 1) / GRID_MAX_COLS);
    const col0 = (merge.primaryCell - 1) % GRID_MAX_COLS;
    for (let r = row0; r < row0 + merge.rowSpan; r++) {
      for (let c = col0; c < col0 + merge.colSpan; c++) {
        if (r * GRID_MAX_COLS + c + 1 === cell) return merge.primaryCell;
      }
    }
  }
  return cell;
}

export function getCellRule(cell: number): GridCellRule | null {
  return gridConfig[cell] ?? null;
}

export function isBuildingAllowedOnCell(
  buildingKey: string,
  category: BuildingCategory,
  cell: number
): boolean {
  const rule = getCellRule(cell);
  if (!rule) return true;
  if (rule.allowedBuildings && rule.allowedBuildings.length > 0) {
    return rule.allowedBuildings.includes(buildingKey);
  }
  if (rule.allowedCategories && rule.allowedCategories.length > 0) {
    return rule.allowedCategories.includes(category);
  }
  return true;
}

export const mainGridConfig: IGridConfig = {
  gridId: "main",
  getGridSize,
  getGridMaxCols: () => GRID_MAX_COLS,
  getGridMerges,
  getAbsorbedCells,
  getCellRule,
  isBuildingAllowedOnCell,
};
