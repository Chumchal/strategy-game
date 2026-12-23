import type { Age, GridId } from "@/core/types/game";
import type { BuildingCategory } from "@/features/buildings/types";
import type { GridCellRule, GridMerge, GridSizeConfig, IGridConfig } from "../types";

interface GridDefinition {
  gridId: GridId;
  maxCols: number;
  getGridSize: (age: Age) => GridSizeConfig;
  cellRules: Record<number, GridCellRule>;
  merges: GridMerge[];
}

// Buňky překryté sloučenou oblastí — všechny kromě primární (levé horní)
function computeAbsorbedCells(merges: GridMerge[], maxCols: number): Set<number> {
  const absorbed = new Set<number>();
  for (const { primaryCell, colSpan, rowSpan } of merges) {
    for (let r = 0; r < rowSpan; r++) {
      for (let c = 0; c < colSpan; c++) {
        const cell = primaryCell + r * maxCols + c;
        if (cell !== primaryCell) absorbed.add(cell);
      }
    }
  }
  return absorbed;
}

// Seznam povolených budov má přednost před seznamem kategorií
function isAllowedByRule(
  rule: GridCellRule | null,
  buildingKey: string,
  category: BuildingCategory
): boolean {
  if (rule?.allowedBuildings?.length) return rule.allowedBuildings.includes(buildingKey);
  if (rule?.allowedCategories?.length) return rule.allowedCategories.includes(category);
  return true;
}

/**
 * Vytvoří konfiguraci mřížky z jejích dat (velikost, omezení buněk, sloučené buňky).
 * @param {GridDefinition} definition - Data mřížky; čísla buněk jsou 1-based a počítaná z maxCols sloupců.
 * @returns {IGridConfig} - Konfigurace používaná komponentou GridPanel.
 */
export function createGridConfig({
  gridId,
  maxCols,
  getGridSize,
  cellRules,
  merges,
}: GridDefinition): IGridConfig {
  const absorbedCells = computeAbsorbedCells(merges, maxCols);
  const getCellRule = (cell: number) => cellRules[cell] ?? null;

  return {
    gridId,
    getGridSize,
    getGridMaxCols: () => maxCols,
    getGridMerges: () => merges,
    getAbsorbedCells: () => absorbedCells,
    getCellRule,
    isBuildingAllowedOnCell: (buildingKey, category, cell) =>
      isAllowedByRule(getCellRule(cell), buildingKey, category),
  };
}
