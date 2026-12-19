"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { useGame } from "@/core/contexts/GameContext";
import {
  BUILDING_KEYS,
  getBuildingConfig,
  getMaxBuildingLevel,
  getMaxPerSettlement,
  checkBuildingRequires,
  checkSettlementBuildingRequires,
  getAvailableWorkers,
} from "@/features/buildings/utils/buildingUtils";
import { getMaxConcurrentSlots } from "@/features/construction/utils/constructionUtils";
import { getAllowedGrids, isBuildingAllowedInGrid } from "@/features/grids/utils/gridCellUtils";
import { DialogHeader } from "./DialogHeader";
import { ConstructionInProgressPanel } from "./ConstructionInProgressPanel";
import { OccupiedCellPanel } from "./OccupiedCellPanel";
import { BuildTabNew } from "./BuildTabNew";
import { BuildTabExisting } from "./BuildTabExisting";
import type { SettlementBuilding, Construction, GridId } from "@/core/types/game";
import type { IGridConfig } from "@/features/grids/types";

interface GridCellDialogProps {
  cell: number;
  occupying: SettlementBuilding | null;
  construction: Construction | null;
  settlementId: string;
  gridId: GridId;
  gridConfig: IGridConfig;
  onClose: () => void;
  onStartMove: (buildingId: string) => void;
}

export function GridCellDialog({
  cell,
  occupying,
  construction,
  settlementId,
  gridId,
  gridConfig,
  onClose,
  onStartMove,
}: GridCellDialogProps) {
  const {
    gameState,
    buildBuilding,
    upgradeBuilding,
    setGridPosition,
    moveBuildingToGrid,
    demolishBuilding,
    toggleBuildingPaused,
  } = useGame();
  const [tab, setTab] = useState<"new" | "existing">("new");

  if (!gameState) return null;
  const settlement = gameState.settlements.find((s) => s.id === settlementId);
  if (!settlement) return null;

  const settlementConstructions = (gameState.constructions ?? []).filter(
    (c) => c.settlementId === settlementId
  );
  const slotsUsed = settlementConstructions.length;
  const maxSlots = getMaxConcurrentSlots(settlement.age);
  const available = getAvailableWorkers(settlement, settlementConstructions);
  const rule = gridConfig.getCellRule(cell);

  const buildableKeys = BUILDING_KEYS.filter((key) => {
    const config = getBuildingConfig(key);
    if (!config) return false;
    if (getMaxBuildingLevel(config, settlement.age, gameState.age) === 0) return false;
    if (!checkBuildingRequires(config.requires, settlement.buildings)) return false;
    if (!checkSettlementBuildingRequires(config.settlementRequires, settlement.buildings))
      return false;
    const inProgressCount = settlementConstructions.filter(
      (c) => c.buildingKey === key && c.type === "build"
    ).length;
    const currentCount =
      settlement.buildings.filter((b) => b.buildingKey === key).length + inProgressCount;
    if (currentCount >= getMaxPerSettlement(config, settlement.age)) return false;
    if (!gridConfig.isBuildingAllowedOnCell(key, config.category, cell)) return false;
    if (!isBuildingAllowedInGrid(key, gridId)) return false;
    return true;
  });

  const unpositioned = settlement.buildings.filter((b) => {
    if (b.gridPosition !== undefined) return false;
    if (!isBuildingAllowedInGrid(b.buildingKey, gridId)) return false;
    const config = getBuildingConfig(b.buildingKey);
    if (!config) return false;
    return gridConfig.isBuildingAllowedOnCell(b.buildingKey, config.category, cell);
  });

  function handleBuild(key: string) {
    buildBuilding(settlementId, key, cell, gridId);
    onClose();
  }

  function handlePlace(buildingId: string) {
    setGridPosition(settlementId, buildingId, cell, gridId);
    onClose();
  }

  function handleUpgrade(instanceId: string) {
    upgradeBuilding(settlementId, instanceId);
    onClose();
  }

  function handleRemove() {
    if (occupying) {
      setGridPosition(settlementId, occupying.id, undefined);
    }
    onClose();
  }

  function handleMove() {
    if (occupying) {
      onStartMove(occupying.id);
    }
  }

  function handleMoveToCity() {
    if (occupying) {
      moveBuildingToGrid(settlementId, occupying.id, "city");
      onClose();
    }
  }

  function handleMoveToMain() {
    if (occupying) {
      moveBuildingToGrid(settlementId, occupying.id, "main");
      onClose();
    }
  }

  function handleDemolish() {
    if (occupying) {
      demolishBuilding(settlementId, occupying.id);
      onClose();
    }
  }

  function handleTogglePaused() {
    if (occupying) {
      toggleBuildingPaused(settlementId, occupying.id);
    }
  }

  const occupyingAllowedGrids = occupying ? getAllowedGrids(occupying.buildingKey) : [];
  const hasCityCenter = settlement.buildings.some((b) => b.buildingKey === "cityCenter");
  const canMoveToCity =
    occupying !== null && gridId === "main" && occupyingAllowedGrids.includes("city") && hasCityCenter;
  const canMoveToMain = occupying !== null && gridId === "city";

  const content = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`bg-roman-dark border-roman-gold/20 flex max-h-[80vh] flex-col rounded-lg border shadow-2xl shadow-black/70 ${!occupying && !construction ? "w-auto" : "w-auto min-w-120"}`}
      >
        <DialogHeader cell={cell} gridId={gridId} rule={rule} onClose={onClose} />

        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-3">
          {construction && !occupying && (
            <ConstructionInProgressPanel construction={construction} />
          )}

          {occupying && (
            <OccupiedCellPanel
              occupying={occupying}
              settlement={settlement}
              resources={gameState.resources}
              settlementConstructions={settlementConstructions}
              slotsUsed={slotsUsed}
              maxSlots={maxSlots}
              playerAge={gameState.age}
              canMoveToCity={canMoveToCity}
              canMoveToMain={canMoveToMain}
              onUpgrade={handleUpgrade}
              onMove={handleMove}
              onMoveToCity={handleMoveToCity}
              onMoveToMain={handleMoveToMain}
              onRemove={handleRemove}
              onDemolish={handleDemolish}
              onTogglePaused={handleTogglePaused}
            />
          )}

          {!occupying && !construction && (
            <>
              <div className="flex gap-1">
                <button
                  onClick={() => setTab("new")}
                  className={`flex-1 rounded border py-1 text-base transition-colors ${
                    tab === "new"
                      ? "border-roman-gold/40 text-roman-stone/80 bg-roman-dark-lighter"
                      : "border-roman-stone-dark/30 text-roman-stone/40 hover:text-roman-stone/60"
                  }`}
                >
                  <span className="px-3 whitespace-nowrap">Nová budova</span>
                </button>
                <button
                  onClick={() => setTab("existing")}
                  className={`flex-1 rounded border py-1 text-base transition-colors ${
                    tab === "existing"
                      ? "border-roman-gold/40 text-roman-stone/80 bg-roman-dark-lighter"
                      : "border-roman-stone-dark/30 text-roman-stone/40 hover:text-roman-stone/60"
                  }`}
                >
                  <span className="px-3 whitespace-nowrap">Umístit existující</span>
                  {unpositioned.length > 0 && (
                    <span className="text-roman-gold/60 ml-1">({unpositioned.length})</span>
                  )}
                </button>
              </div>

              {tab === "new" && (
                <BuildTabNew
                  buildableKeys={buildableKeys}
                  resources={gameState.resources}
                  available={available}
                  slotsUsed={slotsUsed}
                  maxSlots={maxSlots}
                  onBuild={handleBuild}
                />
              )}

              {tab === "existing" && (
                <BuildTabExisting unpositioned={unpositioned} onPlace={handlePlace} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(content, document.body);
}
