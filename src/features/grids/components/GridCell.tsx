"use client";

import {
  getBuildingName,
  canUpgradeSettlementBuilding,
} from "@/features/buildings/utils/buildingUtils";
import { BuildingImage } from "@/features/buildings/components/BuildingImage";
import {
  getConstructionProgress,
  getConstructionRemaining,
} from "@/features/construction/utils/constructionUtils";
import { formatPercentChange } from "@/shared/utils/format";
import { getChangeColor } from "@/features/satisfaction/components/satisfactionColors";
import {
  getAdjacencyBonus,
  getNeighborEffects,
  type PlacementPreview,
} from "@/features/grids/utils/adjacencyUtils";
import {
  formatNeighborEffects,
  getPlacementLabel,
  hasPlacementEffect,
} from "@/features/grids/utils/placementLabels";
import { getBuildDiscounts } from "@/features/townHall/utils/buildModifierUtils";
import { ChevronsUp, CirclePause, Hammer } from "lucide-react";
import type { SettlementBuilding, Construction, Settlement, GameState } from "@/core/types/game";
import type { GridMerge, GridCellRule } from "@/features/grids/types";

interface GridCellProps {
  cell: number;
  building: SettlementBuilding | undefined;
  construction: Construction | undefined;
  upgradeConstruction: Construction | undefined;
  merge: GridMerge | null;
  rule: GridCellRule | null;
  isMoveModeActive: boolean;
  isPlacementModeActive: boolean;
  // Vliv sousedů při stavbě nebo přesunu; null, když sem budova nesmí
  placementPreview: PlacementPreview | null;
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
  placementPreview,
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

  const preview =
    placementPreview && hasPlacementEffect(placementPreview) ? placementPreview : null;

  function getBuildingTitle(occupying: SettlementBuilding): string {
    const title = `${getBuildingName(occupying.buildingKey)} (Úr. ${occupying.level})`;
    const neighbors = getNeighborEffects(settlement, occupying);
    if (neighbors.length === 0) return title;
    const bonus = formatPercentChange(getAdjacencyBonus(settlement, occupying));
    return `${title}\nSousedství: ${bonus} (${formatNeighborEffects(neighbors)})`;
  }

  function getTitle(): string {
    if (building) {
      const title = getBuildingTitle(building);
      if (!upgradeConstruction) return title;
      if (upgradeConstruction.type === "repair") return `${title}\nOprava, zbývá ${remaining} s`;
      return `${title}\nUpgrade → Úr. ${building.level + 1}, zbývá ${remaining} s`;
    }
    if (construction) {
      return `${getBuildingName(construction.buildingKey)} – staví se, zbývá ${remaining} s`;
    }
    return preview ? `Buňka #${cell}\n${getPlacementLabel(preview)}` : `Buňka #${cell}`;
  }

  function getStateClasses(): string {
    if (building) return "border-roman-gold/20 hover:border-roman-gold/50";
    if (construction) return "border-amber-700/30 hover:border-amber-700/60";
    if (preview && preview.total > 0.001) {
      return "border-green-500/50 bg-green-500/15 hover:bg-green-500/25";
    }
    if (preview && preview.total < -0.001) {
      return "border-red-500/50 bg-red-500/15 hover:bg-red-500/25";
    }
    if (isMoveModeActive || isPlacementModeActive) {
      return "border-roman-gold/40 bg-roman-gold/5 hover:bg-roman-gold/10";
    }
    if (rule) return "border-roman-stone/15 bg-roman-stone-dark/10 hover:bg-roman-dark-lighter";
    return "hover:bg-roman-dark-lighter";
  }

  return (
    <div
      onClick={onClick}
      title={getTitle()}
      style={
        merge
          ? { gridColumn: `span ${merge.colSpan}`, gridRow: `span ${merge.rowSpan}` }
          : undefined
      }
      className={[
        "relative cursor-pointer overflow-hidden transition-colors",
        merge ? "min-h-9" : "aspect-square",
        "border",
        // Zvýrazněná buňka má vlastní pozadí i rámeček
        preview ? "" : "bg-roman-dark border-roman-stone-dark/20",
        getStateClasses(),
        isSelected ? "ring-roman-gold/50 ring-1" : "",
      ].join(" ")}
    >
      {building ? (
        <>
          <BuildingImage
            buildingKey={building.buildingKey}
            level={building.level}
            alt={getBuildingName(building.buildingKey)}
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
              gameState.age,
              getBuildDiscounts(gameState, settlement).cost
            ) && (
              <ChevronsUp
                className="absolute top-1 right-1 text-green-900 drop-shadow"
                size={24}
                strokeWidth={3}
              />
            )}
          {building.damaged && (
            <Hammer
              className={`absolute top-2 left-2 text-red-500 drop-shadow ${upgradeConstruction?.type === "repair" ? "animate-pulse" : ""}`}
              size={20}
              strokeWidth={2.5}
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
        <>
          {preview && (
            <span
              className={`absolute inset-0 flex items-center justify-center text-sm font-semibold ${getChangeColor(preview.total)}`}
            >
              {formatPercentChange(preview.total)}
            </span>
          )}
          <span className="text-roman-stone/20 absolute right-0.5 bottom-0.5 text-[7px] leading-none">
            {cell}
          </span>
        </>
      )}

      {progress !== null && (
        <div className="bg-roman-dark/60 absolute right-0 bottom-0 left-0 h-0.75">
          <div
            className={`h-full transition-all duration-500 ${upgradeConstruction?.type === "repair" ? "bg-red-500/80" : upgradeConstruction ? "bg-roman-gold/80" : "bg-amber-500/80"}`}
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
      )}

      {upgradeConstruction?.type === "upgrade" && (
        <ChevronsUp
          className="absolute top-2 right-1 animate-bounce text-green-900 drop-shadow"
          size={24}
          strokeWidth={3}
        />
      )}
    </div>
  );
}
