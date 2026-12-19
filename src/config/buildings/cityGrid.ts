import type { BuildingCategory } from "@/features/buildings/utils/buildingUtils";
import type { Age } from "@/core/types/game";
import type { GridCellRule, GridMerge, GridSizeConfig } from "./grid";
import type { IGridConfig } from "@/features/grids/types";

export const CITY_GRID_MAX_COLS = 15;
export const CITY_GRID_MAX_ROWS = 7;

export function getCityGridSize(age: Age): GridSizeConfig {
  if (age === "Město" || age === "Provincie") return { cols: 11, rows: 5 };
  return { cols: 15, rows: 7 };
}

// Sparse mapa omezení buněk – buňky bez záznamu přijímají libovolnou budovu.
// Příklady:
//   1: { allowedCategories: ["public"] },
const cityGridCellRules: Record<number, GridCellRule> = {};
// Konfigurace sloučených buněk – primární buňka je top-left, span určuje rozměr oblasti.
// Sloučí buňky 8, 9, 23, 24 (2×2 oblast uprostřed horního okraje)
// { primaryCell: 8, colSpan: 2, rowSpan: 2 },
const cityGridMerges: GridMerge[] = [
  { primaryCell: 1, colSpan: 2, rowSpan: 2 },
  { primaryCell: 3, colSpan: 2, rowSpan: 2 },
  { primaryCell: 5, colSpan: 2, rowSpan: 2 },
  { primaryCell: 7, colSpan: 2, rowSpan: 2 },
  { primaryCell: 9, colSpan: 2, rowSpan: 2 },
  { primaryCell: 12, colSpan: 4, rowSpan: 4 },
  { primaryCell: 31, colSpan: 2, rowSpan: 2 },
  { primaryCell: 38, colSpan: 2, rowSpan: 3 },
  { primaryCell: 40, colSpan: 2, rowSpan: 2 },
  { primaryCell: 49, colSpan: 4, rowSpan: 1 },
  { primaryCell: 70, colSpan: 2, rowSpan: 2 },
  { primaryCell: 73, colSpan: 3, rowSpan: 3 },
  { primaryCell: 76, colSpan: 2, rowSpan: 2 },
  { primaryCell: 78, colSpan: 2, rowSpan: 2 },
  { primaryCell: 83, colSpan: 2, rowSpan: 2 },
];

export function getCityGridMerges(): GridMerge[] {
  return cityGridMerges;
}

export function getCityGridAbsorbedCells(): Set<number> {
  const absorbed = new Set<number>();
  for (const merge of cityGridMerges) {
    const row0 = Math.floor((merge.primaryCell - 1) / CITY_GRID_MAX_COLS);
    const col0 = (merge.primaryCell - 1) % CITY_GRID_MAX_COLS;
    for (let r = row0; r < row0 + merge.rowSpan; r++) {
      for (let c = col0; c < col0 + merge.colSpan; c++) {
        const cell = r * CITY_GRID_MAX_COLS + c + 1;
        if (cell !== merge.primaryCell) absorbed.add(cell);
      }
    }
  }
  return absorbed;
}

export function getCityGridCellRule(cell: number): GridCellRule | null {
  return cityGridCellRules[cell] ?? null;
}

export function isBuildingAllowedOnCityCell(
  buildingKey: string,
  category: BuildingCategory,
  cell: number
): boolean {
  const rule = getCityGridCellRule(cell);
  if (!rule) return true;
  if (rule.allowedBuildings && rule.allowedBuildings.length > 0) {
    return rule.allowedBuildings.includes(buildingKey);
  }
  if (rule.allowedCategories && rule.allowedCategories.length > 0) {
    return rule.allowedCategories.includes(category);
  }
  return true;
}

export const cityGridConfig: IGridConfig = {
  gridId: "city",
  getGridSize: getCityGridSize,
  getGridMaxCols: () => CITY_GRID_MAX_COLS,
  getGridMerges: getCityGridMerges,
  getAbsorbedCells: getCityGridAbsorbedCells,
  getCellRule: getCityGridCellRule,
  isBuildingAllowedOnCell: isBuildingAllowedOnCityCell,
};
