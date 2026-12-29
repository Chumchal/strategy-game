import { POPULATION_CLASSES } from "@/core/utils/population";
import { getResourceEntries } from "@/core/utils/resources";
import {
  getMissingRequirements,
  getSlotsFullLabel,
} from "@/features/buildings/utils/buildingLabels";
import {
  getBuildingConfig,
  getBuildCost,
  canAfford,
  hasEnoughWorkers,
} from "@/features/buildings/utils/buildingUtils";
import { BuildingImage } from "@/features/buildings/components/BuildingImage";
import { MissingRequirements } from "@/features/buildings/components/MissingRequirements";
import { ProvidedNeeds } from "@/features/buildings/components/ProvidedNeeds";
import { PlacementBonus } from "@/features/grids/components/PlacementBonus";
import type { PlacementPreview } from "@/features/grids/utils/adjacencyUtils";
import { useCostDiscount } from "@/features/townHall/hooks/useCostDiscount";
import { applyCostDiscount } from "@/features/townHall/utils/buildModifierUtils";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import type { Resources, SettlementBuilding } from "@/core/types/game";
import type { WorkerRequirement } from "@/features/buildings/utils/buildingUtils";

const CLASS_ABBREVIATIONS = { otroci: "Ot", plebejci: "Pl", patricijove: "Pa" };

interface BuildingEntryProps {
  buildingKey: string;
  resources: Resources;
  settlementBuildings: SettlementBuilding[];
  available: WorkerRequirement;
  slotsUsed: number;
  maxSlots: number;
  // Kolik budov tohoto druhu lze ještě postavit; zobrazí se, jen když je jich víc než jedna
  remainingCount: number;
  // Vliv sousedů na vybrané buňce; bez ní se nezobrazí
  placement?: PlacementPreview;
  onBuild: (key: string) => void;
}

// Položka nabídky staveb s cenou, pracovníky a nesplněnými předpoklady; co chybí, je zvýrazněné červeně
export function BuildingEntry({
  buildingKey,
  resources,
  settlementBuildings,
  available,
  slotsUsed,
  maxSlots,
  remainingCount,
  placement,
  onBuild,
}: BuildingEntryProps) {
  const config = getBuildingConfig(buildingKey)!;
  const cost = applyCostDiscount(getBuildCost(buildingKey, 1), useCostDiscount());
  const workersOk = hasEnoughWorkers(available, config.workers);
  const affordable = canAfford(resources, cost);
  const noSlots = slotsUsed >= maxSlots;
  const missing = getMissingRequirements(config, settlementBuildings);
  const canBuild = missing.length === 0 && affordable && workersOk && !noSlots;

  function getTitle(): string | undefined {
    if (missing.length > 0) return "Nesplněné podmínky pro stavbu";
    if (noSlots) return getSlotsFullLabel(slotsUsed, maxSlots);
    if (!workersOk) return "Nedostatek pracovníků";
    if (!affordable) return "Nedostatek surovin";
    return undefined;
  }

  return (
    <div
      onClick={canBuild ? () => onBuild(buildingKey) : undefined}
      title={getTitle()}
      className={`bg-roman-dark-lighter border-roman-stone-dark/30 flex items-center gap-2 rounded border p-1.5 transition-colors ${
        canBuild
          ? "hover:border-roman-gold/50 hover:bg-roman-dark cursor-pointer"
          : "cursor-not-allowed opacity-50"
      }`}
    >
      <div className="my-1 h-20 w-20 shrink-0 overflow-hidden rounded">
        <BuildingImage
          buildingKey={buildingKey}
          level={1}
          alt={config.name}
          width={28}
          height={28}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-1.5">
          <p className="text-roman-stone/80 truncate text-lg font-semibold">{config.name}</p>
          {remainingCount > 1 && (
            <span
              title={`Lze ještě postavit: ${remainingCount}`}
              className="text-roman-gold/70 shrink-0 text-xs"
            >
              {remainingCount}x
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-x-2 gap-y-0.5">
          {POPULATION_CLASSES.filter((cls) => config.workers[cls] > 0).map((cls) => (
            <span
              key={cls}
              className={`text-xs ${available[cls] < config.workers[cls] ? "text-red-400/70" : "text-roman-stone/30"}`}
            >
              {CLASS_ABBREVIATIONS[cls]}: {config.workers[cls]}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-2 gap-y-0.5">
          {getResourceEntries(cost).map(([key, amount]) => (
            <span
              key={key}
              className={`text-sm ${(resources[key] ?? 0) < amount ? "text-red-400/70" : "text-roman-stone/40"}`}
            >
              {RESOURCE_LABELS[key]}: {amount}
            </span>
          ))}
        </div>
        <ProvidedNeeds buildingKey={buildingKey} level={1} />
        {placement && <PlacementBonus preview={placement} />}
        <MissingRequirements reasons={missing} className="text-xs" />
      </div>
    </div>
  );
}
