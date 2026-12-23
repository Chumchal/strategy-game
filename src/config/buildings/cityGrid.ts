import type { Age } from "@/core/types/game";
import type { GridCellRule, GridMerge, GridSizeConfig } from "@/features/grids/types";
import { createGridConfig } from "@/features/grids/utils/createGridConfig";

const GRID_MAX_COLS = 15;

function getGridSize(age: Age): GridSizeConfig {
  if (age === "Město" || age === "Provincie") return { cols: 11, rows: 5 };
  return { cols: 15, rows: 7 };
}

// Sparse mapa omezení buněk – buňky bez záznamu přijímají libovolnou budovu.
// Příklady:
//   1: { allowedCategories: ["public"] },
const cellRules: Record<number, GridCellRule> = {};

// Konfigurace sloučených buněk – primární buňka je top-left, span určuje rozměr oblasti.
// Sloučí buňky 8, 9, 23, 24 (2×2 oblast uprostřed horního okraje)
// { primaryCell: 8, colSpan: 2, rowSpan: 2 },
const merges: GridMerge[] = [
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

export const cityGridConfig = createGridConfig({
  gridId: "city",
  maxCols: GRID_MAX_COLS,
  getGridSize,
  cellRules,
  merges,
});
