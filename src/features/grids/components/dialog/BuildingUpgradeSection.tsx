"use client";

import { getBuildDiscounts } from "@/features/townHall/utils/buildModifierUtils";
import { ChevronsUp } from "lucide-react";
import type {
  GameState,
  ResourceAmounts,
  Resources,
  Settlement,
  SettlementBuilding,
} from "@/core/types/game";
import { POPULATION_CLASSES } from "@/core/utils/population";
import { getResourceEntries } from "@/core/utils/resources";
import { UpgradeBlockedReasons } from "@/features/buildings/components/UpgradeBlockedReasons";
import { getUpgradeTitle } from "@/features/buildings/utils/buildingLabels";
import {
  getAvailableWorkers,
  getMaxBuildingLevel,
  getUpgradeStatus,
} from "@/features/buildings/utils/buildingUtils";
import type {
  BuildingConfigEntry,
  WorkerRequirement,
} from "@/features/buildings/utils/buildingUtils";
import { ConstructionProgress } from "@/features/construction/components/ConstructionProgress";
import {
  getInstanceConstruction,
  getMaxConcurrentSlots,
  getSettlementConstructions,
} from "@/features/construction/utils/constructionUtils";
import { RESOURCE_LABELS } from "@/shared/constants/labels";

const CLASS_LABELS = { otroci: "Otroci", plebejci: "Plebejci", patricijove: "Patricijové" };

interface ExtraWorkersProps {
  needed: WorkerRequirement;
  available: WorkerRequirement;
}

// Pracovníci potřební navíc; chybějící jsou zvýraznění červeně
function ExtraWorkers({ needed, available }: ExtraWorkersProps) {
  const classes = POPULATION_CLASSES.filter((cls) => needed[cls] > 0);
  if (classes.length === 0) return null;

  return (
    <span className="flex flex-wrap gap-x-1.5 text-xs">
      {classes.map((cls, i) => (
        <span
          key={cls}
          className={available[cls] < needed[cls] ? "text-red-400/70" : "text-roman-stone/50"}
        >
          {CLASS_LABELS[cls]}: {needed[cls]}
          {i < classes.length - 1 ? "," : ""}
        </span>
      ))}
    </span>
  );
}

// Cena vylepšení; nedostatkové suroviny jsou zvýrazněné červeně
function UpgradeCost({ cost, resources }: { cost: ResourceAmounts; resources: Resources }) {
  const entries = getResourceEntries(cost);
  if (entries.length === 0) return null;

  return (
    <span className="text-roman-stone/50 text-xs">
      (
      {entries.map(([key, amount], i) => (
        <span key={key} className={(resources[key] ?? 0) < amount ? "text-red-400/70" : undefined}>
          {RESOURCE_LABELS[key]}: {amount}
          {i < entries.length - 1 ? ", " : ""}
        </span>
      ))}
      )
    </span>
  );
}

interface BuildingUpgradeSectionProps {
  building: SettlementBuilding;
  config: BuildingConfigEntry;
  settlement: Settlement;
  gameState: GameState;
  onUpgrade: () => void;
}

// Vylepšení budovy: průběh, dosažené maximum, nebo tlačítko s cenou a nesplněnými podmínkami
export function BuildingUpgradeSection({
  building,
  config,
  settlement,
  gameState,
  onUpgrade,
}: BuildingUpgradeSectionProps) {
  const { resources, age: playerAge } = gameState;
  const constructions = getSettlementConstructions(gameState.constructions ?? [], settlement.id);
  const slotsUsed = constructions.length;
  const maxSlots = getMaxConcurrentSlots(settlement.age);
  const available = getAvailableWorkers(settlement, constructions);

  const upgradeConstruction = getInstanceConstruction(constructions, building.id);
  const status = getUpgradeStatus({
    building,
    config,
    maxLevel: getMaxBuildingLevel(config, settlement.age, playerAge),
    settlementBuildings: settlement.buildings,
    resources,
    available,
    isUpgrading: upgradeConstruction !== undefined,
    hasFreeSlot: slotsUsed < maxSlots,
    playerAge,
    costDiscount: getBuildDiscounts(gameState, settlement).cost,
  });

  if (upgradeConstruction) {
    return (
      <ConstructionProgress
        construction={upgradeConstruction}
        label={upgradeConstruction.type === "repair" ? "Oprava" : `→ Úr. ${status.nextLevel}`}
      />
    );
  }
  if (status.isMaxAbsolute) {
    return <span className="text-roman-stone/40 text-base">Maximální úroveň budovy.</span>;
  }
  if (status.isMaxForAge) {
    return (
      <span className="text-base text-amber-500/70">
        Maximální úroveň budovy pro tento věk sídla.
      </span>
    );
  }

  return (
    <>
      <UpgradeBlockedReasons
        className="text-sm"
        status={status}
        settlementBuildings={settlement.buildings}
      />
      <button
        onClick={onUpgrade}
        disabled={!status.canUpgrade}
        className="bg-roman-gold/10 border-roman-gold/30 text-roman-gold hover:bg-roman-gold/20 text-md w-full rounded border px-0 py-1 transition-colors disabled:cursor-not-allowed disabled:opacity-40"
        title={getUpgradeTitle(status, slotsUsed, maxSlots)}
      >
        <span className="inline-flex items-center gap-2 px-2">
          <ChevronsUp size={36} className="-ml-1 shrink-0" />
          <div className="flex flex-col items-start justify-start">
            <span>Upgradovat na úroveň {status.nextLevel}</span>
            <ExtraWorkers needed={status.workersDiff} available={available} />
            <UpgradeCost cost={status.cost} resources={resources} />
          </div>
        </span>
      </button>
    </>
  );
}
