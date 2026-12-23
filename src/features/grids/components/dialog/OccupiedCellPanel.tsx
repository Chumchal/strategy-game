"use client";

import { useGame } from "@/core/contexts/GameContext";
import type { GameState, GridId, Settlement, SettlementBuilding } from "@/core/types/game";
import { getBuildingConfig } from "@/features/buildings/utils/buildingUtils";
import { BuildingActions } from "./BuildingActions";
import { BuildingInfo } from "./BuildingInfo";
import { BuildingUpgradeSection } from "./BuildingUpgradeSection";

interface OccupiedCellPanelProps {
  building: SettlementBuilding;
  settlement: Settlement;
  gameState: GameState;
  gridId: GridId;
  onClose: () => void;
  onStartMove: (buildingId: string) => void;
}

// Obsah dialogu obsazené buňky: akce s budovou, její údaje a vylepšení
export function OccupiedCellPanel({
  building,
  settlement,
  gameState,
  gridId,
  onClose,
  onStartMove,
}: OccupiedCellPanelProps) {
  const { upgradeBuilding } = useGame();

  const config = getBuildingConfig(building.buildingKey);
  if (!config) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-stretch gap-2">
        <BuildingActions
          building={building}
          config={config}
          settlement={settlement}
          gridId={gridId}
          onClose={onClose}
          onStartMove={onStartMove}
        />
        <div className="flex flex-1 flex-col gap-3">
          <BuildingInfo building={building} config={config} settlement={settlement} />
          <div className="flex flex-col gap-1 p-0.5">
            <BuildingUpgradeSection
              building={building}
              config={config}
              settlement={settlement}
              gameState={gameState}
              onUpgrade={() => {
                upgradeBuilding(settlement.id, building.id);
                onClose();
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
