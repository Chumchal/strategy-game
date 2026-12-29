"use client";

import { useState } from "react";
import {
  ArrowLeftRight,
  CirclePause,
  CirclePlay,
  Landmark,
  LayoutGrid,
  LogOut,
  ScrollText,
  Swords,
} from "lucide-react";
import { useGame } from "@/core/contexts/GameContext";
import type { GridId, Settlement, SettlementBuilding } from "@/core/types/game";
import type { BuildingConfigEntry } from "@/features/buildings/utils/buildingUtils";
import { CuriaDialog, RepairButton } from "@/features/military";
import { TownHallDialog } from "@/features/townHall";
import { isBuildingAllowedInGrid } from "@/features/grids/utils/gridCellUtils";
import { ActionButton } from "./ActionButton";
import { DemolishButton } from "./DemolishButton";

const NEUTRAL_CLASSES =
  "border-roman-stone-dark/40 text-roman-stone/55 hover:border-roman-stone-dark/70 hover:text-roman-stone/90";

interface BuildingActionsProps {
  building: SettlementBuilding;
  config: BuildingConfigEntry;
  settlement: Settlement;
  gridId: GridId;
  onClose: () => void;
  onStartMove: (buildingId: string) => void;
}

// Sloupec akcí s umístěnou budovou
export function BuildingActions({
  building,
  config,
  settlement,
  gridId,
  onClose,
  onStartMove,
}: BuildingActionsProps) {
  const { setGridPosition, moveBuildingToGrid, demolishBuilding, toggleBuildingPaused } = useGame();
  const [isTownHallOpen, setIsTownHallOpen] = useState(false);
  const [isCuriaOpen, setIsCuriaOpen] = useState(false);

  const hasCityCenter = settlement.buildings.some((b) => b.buildingKey === "cityCenter");
  const canMoveToCity =
    gridId === "main" && hasCityCenter && isBuildingAllowedInGrid(building.buildingKey, "city");

  function moveToGrid(targetGridId: GridId) {
    moveBuildingToGrid(settlement.id, building.id, targetGridId);
    onClose();
  }

  return (
    <div className="flex flex-col justify-start gap-3.5">
      <RepairButton settlementId={settlement.id} building={building} size="large" />
      {building.buildingKey === "radnice" && (
        <ActionButton
          icon={ScrollText}
          title="Zaměření města a správci"
          className="border-roman-gold/30 text-roman-gold/65 hover:border-roman-gold/60 hover:text-roman-gold"
          onClick={() => setIsTownHallOpen(true)}
        />
      )}
      {building.buildingKey === "kurie" && (
        <ActionButton
          icon={Swords}
          title="Legát"
          className="border-roman-gold/30 text-roman-gold/65 hover:border-roman-gold/60 hover:text-roman-gold"
          onClick={() => setIsCuriaOpen(true)}
        />
      )}
      {isCuriaOpen && (
        <CuriaDialog settlementId={settlement.id} onClose={() => setIsCuriaOpen(false)} />
      )}
      {isTownHallOpen && (
        <TownHallDialog settlementId={settlement.id} onClose={() => setIsTownHallOpen(false)} />
      )}
      <ActionButton
        icon={building.paused ? CirclePlay : CirclePause}
        title={building.paused ? "Obnovit" : "Pozastavit"}
        className={
          building.paused
            ? "border-amber-700/60 bg-amber-950/30 text-amber-400/80 hover:bg-amber-950/50 hover:text-amber-400"
            : "border-roman-stone-dark/40 text-roman-stone/50 hover:border-roman-stone-dark/70 hover:text-roman-stone/80"
        }
        onClick={() => toggleBuildingPaused(settlement.id, building.id)}
      />
      <ActionButton
        icon={ArrowLeftRight}
        title="Přesunout v mřížce"
        className={NEUTRAL_CLASSES}
        onClick={() => onStartMove(building.id)}
      />
      <ActionButton
        icon={LogOut}
        title="Odebrat z mřížky"
        className="border-red-900/40 text-red-400/60 hover:border-red-900/70 hover:text-red-400"
        onClick={() => {
          setGridPosition(settlement.id, building.id, undefined);
          onClose();
        }}
      />
      {canMoveToCity && (
        <ActionButton
          icon={Landmark}
          title="→ Centrum"
          className="border-roman-gold/30 text-roman-gold/65 hover:border-roman-gold/60 hover:text-roman-gold"
          onClick={() => moveToGrid("city")}
        />
      )}
      {gridId === "city" && (
        <ActionButton
          icon={LayoutGrid}
          title="→ Hlavní mřížka"
          className={NEUTRAL_CLASSES}
          onClick={() => moveToGrid("main")}
        />
      )}
      <DemolishButton
        building={building}
        config={config}
        onDemolish={() => {
          demolishBuilding(settlement.id, building.id);
          onClose();
        }}
      />
    </div>
  );
}
