import {
  getBuildingConfig,
  getBuildCost,
  canAfford,
  hasEnoughWorkers,
} from "@/features/buildings/utils/buildingUtils";
import { BuildingImage } from "@/features/buildings/components/BuildingImage";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import type { Resources, ResourceKey } from "@/core/types/game";
import type { WorkerRequirement } from "@/features/buildings/utils/buildingUtils";

interface BuildingEntryProps {
  buildingKey: string;
  resources: Resources;
  available: WorkerRequirement;
  slotsUsed: number;
  maxSlots: number;
  onBuild: (key: string) => void;
}

export function BuildingEntry({
  buildingKey,
  resources,
  available,
  slotsUsed,
  maxSlots,
  onBuild,
}: BuildingEntryProps) {
  const config = getBuildingConfig(buildingKey)!;
  const cost = getBuildCost(buildingKey, 1);
  const workersOk = hasEnoughWorkers(available, config.workers);
  const affordable = canAfford(resources, cost);
  const noSlots = slotsUsed >= maxSlots;
  const canBuild = affordable && workersOk && !noSlots;

  return (
    <div
      onClick={canBuild ? () => onBuild(buildingKey) : undefined}
      title={
        noSlots
          ? `Stavební sloty obsazeny (${slotsUsed}/${maxSlots})`
          : !workersOk
            ? "Nedostatek pracovníků"
            : !affordable
              ? "Nedostatek surovin"
              : undefined
      }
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
        <p className="text-roman-stone/80 truncate text-lg font-semibold">
          {config.name}
        </p>
        <div className="flex flex-wrap gap-x-2 gap-y-0.5">
          {(
            [
              ["otroci", "Ot"],
              ["plebejci", "Pl"],
              ["patricijove", "Pa"],
            ] as const
          )
            .filter(([cls]) => config.workers[cls] > 0)
            .map(([cls, label]) => {
              const insufficient = available[cls] < config.workers[cls];
              return (
                <span
                  key={cls}
                  className={`text-xs ${insufficient ? "text-red-400/70" : "text-roman-stone/30"}`}
                >
                  {label}: {config.workers[cls]}
                </span>
              );
            })}
        </div>
        <div className="flex flex-wrap gap-x-2 gap-y-0.5">
          {Object.entries(cost).map(([k, v]) => {
            const insufficient = (resources[k as ResourceKey] ?? 0) < v;
            return (
              <span
                key={k}
                className={`text-sm ${insufficient ? "text-red-400/70" : "text-roman-stone/40"}`}
              >
                {RESOURCE_LABELS[k as ResourceKey]}: {v}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
