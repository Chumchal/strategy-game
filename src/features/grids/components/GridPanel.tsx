"use client";

import { useState, useEffect } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { getBuildingConfig, canUpgradeSettlementBuilding } from "@/features/buildings/utils/buildingUtils";
import { BuildingImage } from "@/features/buildings/components/BuildingImage";
import { getConstructionProgress, getConstructionRemaining, getMaxConcurrentSlots } from "@/features/construction/utils/constructionUtils";
import { GridCellDialog } from "./GridCellDialog";
import { useBuildPlacement } from "@/features/buildings/contexts/BuildPlacementContext";
import { isBuildingAllowedInGrid } from "@/features/grids/utils/gridCellUtils";
import { ChevronsUp } from "lucide-react";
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

            const merges = gridConfig.getGridMerges();
            const merge = merges.find((m) => m.primaryCell === cell) ?? null;
            const building = buildingByPos.get(cell);
            const construction = constructionByPos.get(cell);
            const upgradeConstruction = building ? upgradeByBuildingId.get(building.id) : undefined;
            const activeConstruction = construction ?? upgradeConstruction ?? null;
            const rule = gridConfig.getCellRule(cell);
            const isOccupied = !!building || !!construction;
            const isMoveTarget = movingBuildingId !== null && !isOccupied;
            const isPlacementTarget = pendingBuildKey !== null && movingBuildingId === null && !isOccupied;
            const isSelected = selectedCell === cell;

            const progress = activeConstruction ? getConstructionProgress(activeConstruction) : null;
            const remaining = activeConstruction ? getConstructionRemaining(activeConstruction) : null;

            const titleParts: string[] = [];
            if (building) {
              titleParts.push(`${getBuildingConfig(building.buildingKey)?.name ?? building.buildingKey} (Úr. ${building.level})`);
              if (upgradeConstruction) titleParts.push(`Upgrade → Úr. ${building.level + 1}, zbývá ${remaining} s`);
            } else if (construction) {
              titleParts.push(`${getBuildingConfig(construction.buildingKey)?.name ?? construction.buildingKey} – staví se, zbývá ${remaining} s`);
            } else {
              titleParts.push(`Buňka #${cell}`);
            }

            return (
              <div
                key={cell}
                onClick={() => handleCellClick(cell)}
                title={titleParts.join("\n")}
                style={merge ? { gridColumn: `span ${merge.colSpan}`, gridRow: `span ${merge.rowSpan}` } : undefined}
                className={[
                  "relative cursor-pointer transition-colors overflow-hidden",
                  merge ? "min-h-9" : "aspect-square",
                  "bg-roman-dark border border-roman-stone-dark/20",
                  building
                    ? "border-roman-gold/20 hover:border-roman-gold/50"
                    : construction
                    ? "border-amber-700/30 hover:border-amber-700/60"
                    : isMoveTarget || isPlacementTarget
                    ? "border-roman-gold/40 bg-roman-gold/5 hover:bg-roman-gold/10"
                    : rule
                    ? "border-roman-stone/15 bg-roman-stone-dark/10 hover:bg-roman-dark-lighter"
                    : "hover:bg-roman-dark-lighter",
                  isSelected ? "ring-1 ring-roman-gold/50" : "",
                ].join(" ")}
              >
                {building ? (
                  <>
                    <BuildingImage
                      buildingKey={building.buildingKey}
                      level={building.level}
                      alt={getBuildingConfig(building.buildingKey)?.name ?? building.buildingKey}
                      fill
                      className="object-cover p-0.5"
                    />
                    {/* Badge úrovně */}
                    <span className="absolute bottom-1 right-1 flex items-center justify-center w-6 h-6 rounded-full bg-roman-stone-dark/80 border border-roman-stone/50 text-roman-stone text-[13px] font-bold leading-none">
                      {building.level}
                    </span>
                    {/* Šipka dostupného upgradu */}
                    {canUpgradeSettlementBuilding(building, settlement, gameState.resources, upgradeConstruction, slotsUsed, maxSlots) && (
                      <ChevronsUp className="absolute top-1 right-1 text-green-900 drop-shadow" size={24} strokeWidth={3} />
                    )}
                  </>
                ) : construction ? (
                  <>
                    <BuildingImage
                      buildingKey={construction.buildingKey}
                      level={1}
                      alt={construction.buildingKey}
                      fill
                      className="object-cover p-0.5 opacity-35"
                    />
                    {/* Zbývající čas stavby */}
                    <span className="absolute inset-0 flex items-center justify-center text-lg text-amber-400 font-bold drop-shadow-md">
                      {remaining}s
                    </span>
                  </>
                ) : (
                  <span className="absolute bottom-0.5 right-0.5 text-[7px] text-roman-stone/20 leading-none">
                    {cell}
                  </span>
                )}

                {/* Progress bar – stavba nebo upgrade */}
                {progress !== null && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.75 bg-roman-dark/60">
                    <div
                      className={`h-full transition-all duration-500 ${upgradeConstruction ? "bg-roman-gold/80" : "bg-amber-500/80"}`}
                      style={{ width: `${Math.round(progress * 100)}%` }}
                    />
                  </div>
                )}

                {/* Ikona upgradu */}
                {upgradeConstruction && (
                  <ChevronsUp className="animate-bounce absolute top-2 right-1 text-green-900 drop-shadow" size={24} strokeWidth={3} />
                )}
              </div>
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
