import type { Age } from "@/core/types/game";
import type { GridCellRule, GridMerge, GridSizeConfig } from "@/features/grids/types";
import { createGridConfig } from "@/features/grids/utils/createGridConfig";

const GRID_MAX_COLS = 15;

const GRID_SIZE_CONFIG: Record<"small" | "medium" | "large", GridSizeConfig> = {
  small: { cols: 11, rows: 5 },
  medium: { cols: 15, rows: 7 },
  large: { cols: 15, rows: 7 },
};

function getGridSize(age: Age): GridSizeConfig {
  if (age === "Osada" || age === "Vesnice") return GRID_SIZE_CONFIG.small;
  if (age === "Město" || age === "Provincie") return GRID_SIZE_CONFIG.medium;
  return GRID_SIZE_CONFIG.large;
}

// Sparse mapa omezení buněk – buňky bez záznamu přijímají libovolnou budovu.
// Příklady:
//   1: { allowedCategories: ["public"] },
//   113: { allowedBuildings: ["radnice"] },
const cellRules: Record<number, GridCellRule> = {
  12: { allowedBuildings: ["cityCenter"] },
  55: { allowedBuildings: ["vila"] },
};

// Konfigurace sloučených buněk – primární buňka je top-left, span určuje rozměr oblasti.
// Sloučí buňky 8, 9, 23, 24 (2×2 oblast uprostřed horního okraje)
// { primaryCell: 8, colSpan: 2, rowSpan: 2 },
const merges: GridMerge[] = [
  { primaryCell: 12, colSpan: 4, rowSpan: 4 },
  { primaryCell: 55, colSpan: 2, rowSpan: 2 },
  { primaryCell: 74, colSpan: 2, rowSpan: 3 },
  { primaryCell: 119, colSpan: 2, rowSpan: 3 },
  // { primaryCell: 91, colSpan: 6, rowSpan: 1 },
];

export const mainGridConfig = createGridConfig({
  gridId: "main",
  maxCols: GRID_MAX_COLS,
  getGridSize,
  cellRules,
  merges,
});
