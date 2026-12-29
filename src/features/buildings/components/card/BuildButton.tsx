import type { Resources } from "@/core/types/game";
import { countPeople } from "@/core/utils/population";
import { getSlotsFullLabel } from "@/features/buildings/utils/buildingLabels";
import {
  canAfford,
  getBuildCost,
  hasEnoughWorkers,
} from "@/features/buildings/utils/buildingUtils";
import type {
  BuildingConfigEntry,
  WorkerRequirement,
} from "@/features/buildings/utils/buildingUtils";
import { useCostDiscount } from "@/features/townHall/hooks/useCostDiscount";
import { applyCostDiscount } from "@/features/townHall/utils/buildModifierUtils";
import { formatPopulationShort, formatResourceAmounts } from "@/shared/utils/format";

interface BuildButtonProps {
  buildingKey: string;
  config: BuildingConfigEntry;
  resources: Resources;
  available: WorkerRequirement;
  isUnlocked: boolean;
  isFull: boolean;
  slotsUsed: number;
  maxSlots: number;
  onBuild: () => void;
}

// Tlačítko stavby nové budovy s cenou a potřebnými pracovníky
export function BuildButton({
  buildingKey,
  config,
  resources,
  available,
  isUnlocked,
  isFull,
  slotsUsed,
  maxSlots,
  onBuild,
}: BuildButtonProps) {
  const cost = applyCostDiscount(getBuildCost(buildingKey, 1), useCostDiscount());
  const costLabel = formatResourceAmounts(cost);
  const workersLabel = formatPopulationShort(config.workers);
  const workersOk = hasEnoughWorkers(available, config.workers);
  const noSlots = slotsUsed >= maxSlots;

  function getTitle(): string | undefined {
    if (isFull) return "Dosažen maximální počet budov";
    if (!isUnlocked) return "Nesplněné podmínky pro stavbu";
    if (noSlots) return getSlotsFullLabel(slotsUsed, maxSlots);
    if (!workersOk) return `Nedostatek pracovníků (potřeba: ${workersLabel})`;
    return undefined;
  }

  return (
    <button
      onClick={onBuild}
      disabled={!isUnlocked || isFull || noSlots || !canAfford(resources, cost) || !workersOk}
      className="bg-roman-gold/15 border-roman-gold/40 text-roman-gold hover:bg-roman-gold/25 w-full border px-2 py-1.5 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40"
      title={getTitle()}
    >
      {isFull ? "Plná kapacita" : "Postav"}
      {!isFull && (
        <span className="text-roman-stone/50 ml-1">
          {costLabel && <span className="text-roman-stone/60 text-xs">({costLabel})</span>}
        </span>
      )}
      {!isFull && countPeople(config.workers) > 0 && (
        <span className={`ml-1 text-xs ${workersOk ? "text-roman-stone/50" : "text-red-400/80"}`}>
          · {workersLabel}
        </span>
      )}
    </button>
  );
}
