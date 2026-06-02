"use client";

import {
  getBuildingConfig,
  canUpgradeSettlementBuilding,
} from "@/features/buildings/utils/buildingUtils";
import { BuildingImage } from "@/features/buildings/components/BuildingImage";
import {
  getConstructionProgress,
  getConstructionRemaining,
} from "@/features/construction/utils/constructionUtils";
import { ChevronsUp, CirclePause } from "lucide-react";
import type { SettlementBuilding, Construction, Settlement, GameState } from "@/core/types/game";
import type { GridMerge, GridCellRule } from "@/config/buildings/grid";

interface GridCellProps {
  cell: number;
  building: SettlementBuilding | undefined;
  construction: Construction | undefined;
  upgradeConstruction: Construction | undefined;
  merge: GridMerge | null;
  rule: GridCellRule | null;
  isMoveModeActive: boolean;
  isPlacementModeActive: boolean;
  isSelected: boolean;
  slotsUsed: number;
  maxSlots: number;
  settlement: Settlement;
  gameState: GameState;
  onClick: () => void;
}

export function GridCell({
  cell,
  building,
  construction,
  upgradeConstruction,
  merge,
  rule,
  isMoveModeActive,
  isPlacementModeActive,
  isSelected,
  slotsUsed,
  maxSlots,
  settlement,
  gameState,
  onClick,
}: GridCellProps) {
  const activeConstruction = construction ?? upgradeConstruction ?? null;
  const progress = activeConstruction ? getConstructionProgress(activeConstruction) : null;
  const remaining = activeConstruction ? getConstructionRemaining(activeConstruction) : null;

  const isOccupied = !!building || !!construction;
  const isMoveTarget = isMoveModeActive && !isOccupied;
  const isPlacementTarget = isPlacementModeActive && !isOccupied;

  const titleParts: string[] = [];
  if (building) {
    titleParts.push(
      `${getBuildingConfig(building.buildingKey)?.name ?? building.buildingKey} (Úr. ${building.level})`
    );
    if (upgradeConstruction)
      titleParts.push(`Upgrade → Úr. ${building.level + 1}, zbývá ${remaining} s`);
  } else if (construction) {
    titleParts.push(
      `${getBuildingConfig(construction.buildingKey)?.name ?? construction.buildingKey} – staví se, zbývá ${remaining} s`
    );
  } else {
    titleParts.push(`Buňka #${cell}`);
  }

  return (
    <div
      onClick={onClick}
      title={titleParts.join("\n")}
      style={
        merge
          ? { gridColumn: `span ${merge.colSpan}`, gridRow: `span ${merge.rowSpan}` }
          : undefined
      }
      className={[
        "relative cursor-pointer overflow-hidden transition-colors",
        merge ? "min-h-9" : "aspect-square",
        "bg-roman-dark border-roman-stone-dark/20 border",
        building
          ? "border-roman-gold/20 hover:border-roman-gold/50"
          : construction
            ? "border-amber-700/30 hover:border-amber-700/60"
            : isMoveTarget || isPlacementTarget
              ? "border-roman-gold/40 bg-roman-gold/5 hover:bg-roman-gold/10"
              : rule
                ? "border-roman-stone/15 bg-roman-stone-dark/10 hover:bg-roman-dark-lighter"
                : "hover:bg-roman-dark-lighter",
        isSelected ? "ring-roman-gold/50 ring-1" : "",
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
          <span className="bg-roman-stone-dark/80 border-roman-stone/50 text-roman-stone absolute right-1 bottom-1 flex h-6 w-6 items-center justify-center rounded-full border text-[13px] leading-none font-bold">
            {building.level}
          </span>
          {!building.paused &&
            canUpgradeSettlementBuilding(
              building,
              settlement,
              gameState.resources,
              upgradeConstruction,
              slotsUsed,
              maxSlots,
              gameState.age
            ) && (
              <ChevronsUp
                className="absolute top-1 right-1 text-green-900 drop-shadow"
                size={24}
                strokeWidth={3}
              />
            )}
          {building.paused && (
            <CirclePause
              className="text-roman-red/90 absolute top-2 right-2 drop-shadow"
              size={20}
              strokeWidth={2.5}
            />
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
          <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-amber-400 drop-shadow-md">
            {remaining}s
          </span>
        </>
      ) : (
        <span className="text-roman-stone/20 absolute right-0.5 bottom-0.5 text-[7px] leading-none">
          {cell}
        </span>
      )}

      {progress !== null && (
        <div className="bg-roman-dark/60 absolute right-0 bottom-0 left-0 h-0.75">
          <div
            className={`h-full transition-all duration-500 ${upgradeConstruction ? "bg-roman-gold/80" : "bg-amber-500/80"}`}
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
      )}

      {upgradeConstruction && (
        <ChevronsUp
          className="absolute top-2 right-1 animate-bounce text-green-900 drop-shadow"
          size={24}
          strokeWidth={3}
        />
      )}
    </div>
  );
}
