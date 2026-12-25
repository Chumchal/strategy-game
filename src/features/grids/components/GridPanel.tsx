"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { useRerenderInterval } from "@/core/hooks/useRerenderInterval";
import { useBuildPlacement } from "@/features/buildings/contexts/BuildPlacementContext";
import { getBuildingName } from "@/features/buildings/utils/buildingUtils";
import {
  getInstanceConstruction,
  getMaxConcurrentSlots,
  getSettlementConstructions,
} from "@/features/construction/utils/constructionUtils";
import type { IGridConfig } from "@/features/grids/types";
import { getPlacementPreview } from "@/features/grids/utils/adjacencyUtils";
import {
  canPlaceBuildingOnCell,
  getVisibleCells,
  mapByGridPosition,
} from "@/features/grids/utils/gridCellUtils";
import { GridCellDialog } from "./dialog/GridCellDialog";
import { GridCell } from "./GridCell";
import { GridModeBanner } from "./GridModeBanner";

// Jak často se překresluje průběh staveb
const PROGRESS_REFRESH_MS = 500;

interface GridPanelProps {
  settlementId: string;
  gridConfig: IGridConfig;
}

export function GridPanel({ settlementId, gridConfig }: GridPanelProps) {
  const { gameState, setGridPosition, buildBuilding } = useGame();
  const { pendingBuildKey, setPendingBuildKey } = useBuildPlacement();
  const [selectedCell, setSelectedCell] = useState<number | null>(null);
  const [movingBuildingId, setMovingBuildingId] = useState<string | null>(null);
  useRerenderInterval(PROGRESS_REFRESH_MS);

  const settlement = gameState?.settlements.find((s) => s.id === settlementId);
  if (!gameState || !settlement) return null;

  const { gridId } = gridConfig;
  const { cols, rows } = gridConfig.getGridSize(settlement.age);
  const absorbedCells = gridConfig.getAbsorbedCells();
  const merges = gridConfig.getGridMerges();
  const visibleCells = getVisibleCells(cols, rows, gridConfig.getGridMaxCols()).filter(
    (cell) => !absorbedCells.has(cell)
  );

  const constructions = getSettlementConstructions(gameState.constructions ?? [], settlementId);
  const slotsUsed = constructions.length;
  const maxSlots = getMaxConcurrentSlots(settlement.age);

  const buildingByPos = mapByGridPosition(settlement.buildings, gridId);
  const constructionByPos = mapByGridPosition(constructions, gridId);
  // Vylepšení nebo oprava budovy; obojí blokuje další vylepšení
  const findUpgrade = (buildingId: string) => getInstanceConstruction(constructions, buildingId);

  // Přesun budovy má přednost před umisťováním nové stavby
  const isMoving = movingBuildingId !== null;
  const isPlacing = pendingBuildKey !== null && !isMoving;

  const movingBuilding = settlement.buildings.find((b) => b.id === movingBuildingId);
  const placedKey = movingBuilding?.buildingKey ?? (isPlacing ? pendingBuildKey : null);

  // Vliv sousedů na volných buňkách, kam umisťovaná budova smí
  function getCellPreview(cell: number) {
    if (!placedKey || buildingByPos.has(cell) || constructionByPos.has(cell)) return null;
    if (!canPlaceBuildingOnCell(placedKey, gridConfig, cell)) return null;
    return getPlacementPreview(settlement!, placedKey, { gridId, cell }, movingBuilding?.id);
  }

  function handleCellClick(cell: number) {
    if (!isMoving && !isPlacing) {
      setSelectedCell(cell);
      return;
    }
    if (buildingByPos.has(cell) || constructionByPos.has(cell)) return;

    if (isMoving) {
      setGridPosition(settlementId, movingBuildingId, cell, gridId);
      setMovingBuildingId(null);
    } else if (isPlacing && canPlaceBuildingOnCell(pendingBuildKey, gridConfig, cell)) {
      buildBuilding(settlementId, pendingBuildKey, cell, gridId);
      setPendingBuildKey(null);
    }
  }

  return (
    <div className="relative flex flex-col">
      {/* Mřížka */}
      <div className="overflow-auto">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: "1px",
            minWidth: `${cols * 36}px`,
          }}
          className="bg-roman-stone-dark/15 overflow-hidden rounded"
        >
          {visibleCells.map((cell) => {
            const merge = merges.find((m) => m.primaryCell === cell) ?? null;
            const building = buildingByPos.get(cell);
            const construction = constructionByPos.get(cell);
            const upgradeConstruction = building && findUpgrade(building.id);
            const rule = gridConfig.getCellRule(cell);

            return (
              <GridCell
                key={cell}
                cell={cell}
                building={building}
                construction={construction}
                upgradeConstruction={upgradeConstruction}
                merge={merge}
                rule={rule}
                isMoveModeActive={isMoving}
                isPlacementModeActive={isPlacing}
                placementPreview={getCellPreview(cell)}
                isSelected={selectedCell === cell}
                slotsUsed={slotsUsed}
                maxSlots={maxSlots}
                settlement={settlement}
                gameState={gameState}
                onClick={() => handleCellClick(cell)}
              />
            );
          })}
        </div>
      </div>

      {isPlacing && (
        <GridModeBanner onCancel={() => setPendingBuildKey(null)}>
          Stavba: <strong>{getBuildingName(pendingBuildKey)}</strong> — klikněte na volnou buňku
        </GridModeBanner>
      )}

      {isMoving && (
        <GridModeBanner onCancel={() => setMovingBuildingId(null)}>
          Přesun:{" "}
          <span className="font-semibold">
            {movingBuilding ? getBuildingName(movingBuilding.buildingKey) : ""}
          </span>{" "}
          — klikněte na prázdnou buňku
        </GridModeBanner>
      )}

      {/* Dialog pro buňku */}
      {selectedCell !== null && (
        <GridCellDialog
          cell={selectedCell}
          occupying={buildingByPos.get(selectedCell) ?? null}
          construction={constructionByPos.get(selectedCell) ?? null}
          settlementId={settlementId}
          gridConfig={gridConfig}
          onClose={() => setSelectedCell(null)}
          onStartMove={(id) => {
            setMovingBuildingId(id);
            setSelectedCell(null);
          }}
        />
      )}
    </div>
  );
}
