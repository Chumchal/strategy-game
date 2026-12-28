"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import type { GameState, Settlement } from "@/core/types/game";
import {
  getAvailableWorkers,
  getOfferedBuildingKeys,
  getRemainingBuildCount,
} from "@/features/buildings/utils/buildingUtils";
import {
  getMaxConcurrentSlots,
  getSettlementConstructions,
} from "@/features/construction/utils/constructionUtils";
import type { IGridConfig } from "@/features/grids/types";
import { getPlacementPreview } from "@/features/grids/utils/adjacencyUtils";
import { canPlaceBuildingOnCell } from "@/features/grids/utils/gridCellUtils";
import { BuildTabExisting } from "./BuildTabExisting";
import { BuildTabNew } from "./BuildTabNew";

interface TabButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
  children?: React.ReactNode;
}

function TabButton({ label, isActive, onClick, children }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 rounded border py-1 text-base transition-colors ${
        isActive
          ? "border-roman-gold/40 text-roman-stone/80 bg-roman-dark-lighter"
          : "border-roman-stone-dark/30 text-roman-stone/40 hover:text-roman-stone/60"
      }`}
    >
      <span className="px-3 whitespace-nowrap">{label}</span>
      {children}
    </button>
  );
}

interface EmptyCellPanelProps {
  cell: number;
  settlement: Settlement;
  gameState: GameState;
  gridConfig: IGridConfig;
  onClose: () => void;
}

// Obsah dialogu prázdné buňky: stavba nové budovy, nebo umístění již postavené
export function EmptyCellPanel({
  cell,
  settlement,
  gameState,
  gridConfig,
  onClose,
}: EmptyCellPanelProps) {
  const { buildBuilding, setGridPosition } = useGame();
  const [tab, setTab] = useState<"new" | "existing">("new");

  const { gridId } = gridConfig;
  const constructions = getSettlementConstructions(gameState.constructions ?? [], settlement.id);

  const offeredKeys = getOfferedBuildingKeys(settlement, constructions, gameState.age).filter(
    (key) => canPlaceBuildingOnCell(key, gridConfig, cell)
  );
  const unpositioned = settlement.buildings.filter(
    (b) => b.gridPosition === undefined && canPlaceBuildingOnCell(b.buildingKey, gridConfig, cell)
  );

  const getPlacement = (key: string, movingId?: string) =>
    getPlacementPreview(settlement, key, { gridId, cell }, movingId);

  function handleBuild(key: string) {
    buildBuilding(settlement.id, key, cell, gridId);
    onClose();
  }

  function handlePlace(buildingId: string) {
    setGridPosition(settlement.id, buildingId, cell, gridId);
    onClose();
  }

  return (
    <>
      <div className="flex gap-1">
        <TabButton label="Nová budova" isActive={tab === "new"} onClick={() => setTab("new")} />
        <TabButton
          label="Umístit existující"
          isActive={tab === "existing"}
          onClick={() => setTab("existing")}
        >
          {unpositioned.length > 0 && (
            <span className="text-roman-gold/60 ml-1">({unpositioned.length})</span>
          )}
        </TabButton>
      </div>

      {tab === "new" && (
        <BuildTabNew
          offeredKeys={offeredKeys}
          resources={gameState.resources}
          settlementBuildings={settlement.buildings}
          available={getAvailableWorkers(settlement, constructions)}
          slotsUsed={constructions.length}
          maxSlots={getMaxConcurrentSlots(settlement.age)}
          getRemainingCount={(key) => getRemainingBuildCount(key, settlement, constructions)}
          getPlacement={getPlacement}
          onBuild={handleBuild}
        />
      )}
      {tab === "existing" && (
        <BuildTabExisting
          unpositioned={unpositioned}
          getPlacement={getPlacement}
          onPlace={handlePlace}
        />
      )}
    </>
  );
}
