import { useState } from "react";
import { CirclePause, CirclePlay, ScrollText, Swords } from "lucide-react";
import { useGame } from "@/core/contexts/GameContext";
import type { Construction, SettlementBuilding } from "@/core/types/game";
import { UpgradeBlockedReasons } from "@/features/buildings/components/UpgradeBlockedReasons";
import { getUpgradeTitle } from "@/features/buildings/utils/buildingLabels";
import type { UpgradeStatus } from "@/features/buildings/utils/buildingUtils";
import { CuriaDialog, RepairButton } from "@/features/military";
import { TownHallDialog } from "@/features/townHall";
import { ConstructionProgress } from "@/features/construction/components/ConstructionProgress";
import { BuildingDemolishIconBtn } from "./BuildingDemolishIconBtn";

interface BuildingInstanceRowProps {
  building: SettlementBuilding;
  status: UpgradeStatus;
  upgradeConstruction: Construction | undefined;
  settlementBuildings: SettlementBuilding[];
  slotsUsed: number;
  maxSlots: number;
  onUpgrade: () => void;
  onDemolish: () => void;
  onTogglePaused: () => void;
}

// Postavená budova na kartě: pozastavení, demolice a vylepšení
export function BuildingInstanceRow({
  building,
  status,
  upgradeConstruction,
  settlementBuildings,
  slotsUsed,
  maxSlots,
  onUpgrade,
  onDemolish,
  onTogglePaused,
}: BuildingInstanceRowProps) {
  const { selectedSettlement } = useGame();
  const [isTownHallOpen, setIsTownHallOpen] = useState(false);
  const [isCuriaOpen, setIsCuriaOpen] = useState(false);
  const { nextLevel, isMaxAbsolute, isMaxForAge, requiresMet, settlementRequiresMet } = status;
  const isUpgradeOffered = !isMaxAbsolute && !isMaxForAge && !upgradeConstruction;

  function getTitle(): string {
    const levelConditionsMet = requiresMet && settlementRequiresMet;
    if (slotsUsed < maxSlots && status.workersOk && !levelConditionsMet) {
      return "Nesplněné podmínky pro tento level";
    }
    return getUpgradeTitle(status, slotsUsed, maxSlots);
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-1">
        <div className="flex items-center gap-1.5">
          <span
            className={`text-xs ${building.damaged ? "text-red-400" : "text-roman-stone/80"}`}
            title={building.damaged ? "Poškozeno při útoku" : undefined}
          >
            Úr. {building.level}
          </span>
          {selectedSettlement && (
            <RepairButton settlementId={selectedSettlement.id} building={building} />
          )}
          <button
            onClick={onTogglePaused}
            className={`transition-colors ${building.paused ? "text-amber-400/80 hover:text-amber-300" : "text-roman-stone/35 hover:text-amber-400/70"}`}
            title={building.paused ? "Obnovit provoz" : "Pozastavit provoz"}
          >
            {building.paused ? <CirclePlay size={16} /> : <CirclePause size={16} />}
          </button>
          <BuildingDemolishIconBtn
            buildingKey={building.buildingKey}
            level={building.level}
            onConfirm={onDemolish}
          />
        </div>
        {isMaxAbsolute && <span className="text-roman-stone/40 text-xs">Max</span>}
        {!isMaxAbsolute && isMaxForAge && (
          <span className="text-xs text-amber-500/70">Max věk</span>
        )}
        {isUpgradeOffered && (
          <button
            onClick={onUpgrade}
            disabled={!status.canUpgrade}
            className="bg-roman-gold/10 border-roman-gold/30 text-roman-gold hover:bg-roman-gold/20 border px-2 py-0.5 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40"
            title={getTitle()}
          >
            ↑ Lv.{nextLevel}
          </button>
        )}
      </div>
      {building.buildingKey === "radnice" && (
        <button
          onClick={() => setIsTownHallOpen(true)}
          className="text-roman-gold/70 hover:text-roman-gold flex items-center gap-1.5 text-xs transition-colors"
        >
          <ScrollText size={14} />
          Zaměření a správci
        </button>
      )}
      {building.buildingKey === "kurie" && (
        <button
          onClick={() => setIsCuriaOpen(true)}
          className="text-roman-gold/70 hover:text-roman-gold flex items-center gap-1.5 text-xs transition-colors"
        >
          <Swords size={14} />
          Legát
        </button>
      )}
      {isCuriaOpen && selectedSettlement && (
        <CuriaDialog settlementId={selectedSettlement.id} onClose={() => setIsCuriaOpen(false)} />
      )}
      {isTownHallOpen && selectedSettlement && (
        <TownHallDialog
          settlementId={selectedSettlement.id}
          onClose={() => setIsTownHallOpen(false)}
        />
      )}
      {isUpgradeOffered && (
        <UpgradeBlockedReasons status={status} settlementBuildings={settlementBuildings} />
      )}
      {upgradeConstruction && (
        <ConstructionProgress
          construction={upgradeConstruction}
          label={upgradeConstruction.type === "repair" ? "Oprava" : `→ Lv.${nextLevel}`}
        />
      )}
    </div>
  );
}
