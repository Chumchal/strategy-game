"use client";

import { createPortal } from "react-dom";
import { useGame } from "@/core/contexts/GameContext";
import type { Construction, SettlementBuilding } from "@/core/types/game";
import type { IGridConfig } from "@/features/grids/types";
import { ConstructionInProgressPanel } from "./ConstructionInProgressPanel";
import { DialogHeader } from "./DialogHeader";
import { EmptyCellPanel } from "./EmptyCellPanel";
import { OccupiedCellPanel } from "./OccupiedCellPanel";

interface GridCellDialogProps {
  cell: number;
  occupying: SettlementBuilding | null;
  construction: Construction | null;
  settlementId: string;
  gridConfig: IGridConfig;
  onClose: () => void;
  onStartMove: (buildingId: string) => void;
}

// Dialog buňky mřížky; obsah se liší podle toho, zda je buňka prázdná, rozestavěná nebo obsazená
export function GridCellDialog({
  cell,
  occupying,
  construction,
  settlementId,
  gridConfig,
  onClose,
  onStartMove,
}: GridCellDialogProps) {
  const { gameState } = useGame();

  const settlement = gameState?.settlements.find((s) => s.id === settlementId);
  if (!gameState || !settlement || typeof document === "undefined") return null;

  const { gridId } = gridConfig;
  const isEmpty = !occupying && !construction;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`bg-roman-dark border-roman-gold/20 flex max-h-[80vh] w-auto flex-col rounded-lg border shadow-2xl shadow-black/70 ${isEmpty ? "" : "min-w-120"}`}
      >
        <DialogHeader
          cell={cell}
          gridId={gridId}
          rule={gridConfig.getCellRule(cell)}
          onClose={onClose}
        />

        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-3">
          {construction && !occupying && (
            <ConstructionInProgressPanel construction={construction} />
          )}

          {occupying && (
            <OccupiedCellPanel
              building={occupying}
              settlement={settlement}
              gameState={gameState}
              gridId={gridId}
              onClose={onClose}
              onStartMove={onStartMove}
            />
          )}

          {isEmpty && (
            <EmptyCellPanel
              cell={cell}
              settlement={settlement}
              gameState={gameState}
              gridConfig={gridConfig}
              onClose={onClose}
            />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
