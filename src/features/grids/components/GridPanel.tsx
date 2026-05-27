"use client";

import { useState, useEffect } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { getBuildingConfig } from "@/features/buildings/utils/buildingUtils";
import { getMaxConcurrentSlots } from "@/features/construction/utils/constructionUtils";
import { GridCellDialog } from "./dialog/GridCellDialog";
import { GridCell } from "./GridCell";
import { useBuildPlacement } from "@/features/buildings/contexts/BuildPlacementContext";
import { isBuildingAllowedInGrid } from "@/features/grids/utils/gridCellUtils";
import type { SettlementBuilding, Construction } from "@/core/types/game";
import type { IGridConfig } from "@/features/grids/types";

interface GridPanelProps {
  settlementId: string;
  gridConfig: IGridConfig;
}

export function GridPanel({ settlementId, gridConfig }: GridPanelProps) {
  const { gameState, setGridPosition, buildBuilding } = useGame();
  const { pendingBuildKey, setPendingBuildKey } = useBuildPlacement();
  const [selectedCell, setSelectedCell] = useState<number | null>(null);
  const [movingBuildingId, setMovingBuildingId] = useState<string | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 500);
    return () => clearInterval(id);
  }, []);

  if (!gameState) return null;
  const settlement = gameState.settlements.find((s) => s.id === settlementId);
  if (!settlement) return null;

  const { gridId } = gridConfig;
  const absorbedCells = gridConfig.getAbsorbedCells();
  const maxCols = gridConfig.getGridMaxCols();

  const { cols, rows } = gridConfig.getGridSize(settlement.age);
  const merges = gridConfig.getGridMerges();
  const visibleCells: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      visibleCells.push(r * maxCols + c + 1);
    }
  }

  // Mapa: pozice → budova (filtrováno dle gridId)
  const buildingByPos = new Map<number, SettlementBuilding>();
  for (const b of settlement.buildings) {
    if ((b.gridId ?? "main") === gridId && b.gridPosition !== undefined) {
      buildingByPos.set(b.gridPosition, b);
    }
  }

  // Mapa: pozice → probíhající stavba (filtrováno dle gridId)
  const constructionByPos = new Map<number, Construction>();
  for (const c of gameState.constructions ?? []) {
    if (
      c.settlementId === settlementId &&
      (c.gridId ?? "main") === gridId &&
      c.gridPosition !== undefined
    ) {
      constructionByPos.set(c.gridPosition, c);
    }
  }

  // Mapa: buildingInstanceId → probíhající upgrade
  const upgradeByBuildingId = new Map<string, Construction>();
  for (const c of gameState.constructions ?? []) {
    if (c.settlementId === settlementId && c.type === "upgrade" && c.buildingInstanceId) {
      upgradeByBuildingId.set(c.buildingInstanceId, c);
    }
  }

  const slotsUsed = (gameState.constructions ?? []).filter((c) => c.settlementId === settlementId).length;
  const maxSlots = getMaxConcurrentSlots(settlement.age);

  function handleCellClick(cell: number) {
    if (pendingBuildKey !== null && movingBuildingId === null) {
      const config = getBuildingConfig(pendingBuildKey);
      const occupied = buildingByPos.has(cell) || constructionByPos.has(cell);
      if (
        !occupied &&
        config &&
        gridConfig.isBuildingAllowedOnCell(pendingBuildKey, config.category, cell) &&
        isBuildingAllowedInGrid(pendingBuildKey, gridId)
      ) {
        buildBuilding(settlementId, pendingBuildKey, cell, gridId);
        setPendingBuildKey(null);
      }
      return;
    }
    if (movingBuildingId !== null) {
      const occupied = buildingByPos.has(cell) || constructionByPos.has(cell);
      if (!occupied) {
        setGridPosition(settlementId, movingBuildingId, cell, gridId);
        setMovingBuildingId(null);
      }
      return;
    }
    setSelectedCell(cell);
  }

  const movingBuilding = movingBuildingId
    ? settlement.buildings.find((b) => b.id === movingBuildingId)
    : null;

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
          className="bg-roman-stone-dark/15 rounded overflow-hidden"
        >
          {visibleCells.map((cell) => {
            if (absorbedCells.has(cell)) return null;

            const merge = merges.find((m) => m.primaryCell === cell) ?? null;
            const building = buildingByPos.get(cell);
            const construction = constructionByPos.get(cell);
            const upgradeConstruction = building ? upgradeByBuildingId.get(building.id) : undefined;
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
                isMoveModeActive={movingBuildingId !== null}
                isPlacementModeActive={pendingBuildKey !== null && movingBuildingId === null}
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

      {/* Banner placement mode */}
      {pendingBuildKey && !movingBuildingId && (
        <div className="absolute top-2 left-2 right-2 z-10 flex items-center justify-between px-3 py-1.5 bg-roman-gold/5 border border-roman-gold/25 rounded text-xs text-roman-gold/80 backdrop-blur-sm">
          <span>
            Stavba: <strong>{getBuildingConfig(pendingBuildKey)?.name ?? pendingBuildKey}</strong> — klikněte na volnou buňku
          </span>
          <button
            onClick={() => setPendingBuildKey(null)}
            className="text-red-400/80 hover:text-red-400 transition-colors ml-3"
          >
            Zrušit
          </button>
        </div>
      )}

      {/* Banner přesunu */}
      {movingBuildingId && (
        <div className="absolute top-2 left-2 right-2 z-10 flex items-center justify-between px-3 py-1.5 bg-roman-gold/5 border border-roman-gold/25 rounded text-xs text-roman-gold/80 backdrop-blur-sm">
          <span>
            Přesun: <span className="font-semibold">
              {movingBuilding ? getBuildingConfig(movingBuilding.buildingKey)?.name ?? movingBuilding.buildingKey : ""}
            </span> — klikněte na prázdnou buňku
          </span>
          <button
            onClick={() => setMovingBuildingId(null)}
            className="text-red-400/80 hover:text-red-400 transition-colors ml-3"
          >
            Zrušit
          </button>
        </div>
      )}

      {/* Dialog pro buňku */}
      {selectedCell !== null && (
        <GridCellDialog
          cell={selectedCell}
          occupying={buildingByPos.get(selectedCell) ?? null}
          construction={constructionByPos.get(selectedCell) ?? null}
          settlementId={settlementId}
          gridId={gridId}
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
