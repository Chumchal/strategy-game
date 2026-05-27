import {
  getBuildingConfig,
  getBuildCost,
  canAfford,
  hasEnoughWorkers,
} from "@/features/buildings/utils/buildingUtils";
import { BuildingImage } from "@/features/buildings/components/BuildingImage";
import { RESOURCE_LABELS, CATEGORY_LABELS } from "@/shared/constants/labels";
import type { Resources, ResourceKey } from "@/core/types/game";
import type { WorkerRequirement } from "@/features/buildings/utils/buildingUtils";

const CATEGORY_ORDER = ["food", "production", "housing", "public"] as const;

interface BuildTabNewProps {
  buildableKeys: string[];
  resources: Resources;
  available: WorkerRequirement;
  slotsUsed: number;
  maxSlots: number;
  onBuild: (key: string) => void;
}

export function BuildTabNew({
  buildableKeys,
  resources,
  available,
  slotsUsed,
  maxSlots,
  onBuild,
}: BuildTabNewProps) {
  const cols = CATEGORY_ORDER
    .map((cat) => ({
      cat,
      keys: buildableKeys.filter((k) => getBuildingConfig(k)?.category === cat),
    }))
    .filter(({ keys }) => keys.length > 0);

  if (cols.length === 0) {
    return (
      <p className="text-roman-stone/40 text-xs text-center py-3">
        Žádná budova není dostupná pro tuto buňku.
      </p>
    );
  }

  return (
    <div className="flex flex-row gap-3">
      {cols.map(({ cat, keys }) => (
        <div key={cat} className="flex flex-col gap-1.5 min-w-37.5">
          <p className="text-roman-stone/40 text-[10px] uppercase tracking-wider border-b border-roman-stone-dark/30 pb-1">
            {CATEGORY_LABELS[cat]}
          </p>
          {keys.map((key) => {
            const config = getBuildingConfig(key)!;
            const cost = getBuildCost(key, 1);
            const workersOk = hasEnoughWorkers(available, config.workers);
            const affordable = canAfford(resources, cost);
            const noSlots = slotsUsed >= maxSlots;
            const canBuild = affordable && workersOk && !noSlots;
            return (
              <div
                key={key}
                onClick={canBuild ? () => onBuild(key) : undefined}
                title={
                  noSlots ? `Stavební sloty obsazeny (${slotsUsed}/${maxSlots})` :
                  !workersOk ? "Nedostatek pracovníků" :
                  !affordable ? "Nedostatek surovin" : undefined
                }
                className={`flex items-center gap-2 p-1.5 bg-roman-dark-lighter border border-roman-stone-dark/30 rounded transition-colors ${
                  canBuild
                    ? "cursor-pointer hover:border-roman-gold/50 hover:bg-roman-dark"
                    : "cursor-not-allowed opacity-50"
                }`}
              >
                <div className="w-7 h-7 shrink-0 overflow-hidden rounded">
                  <BuildingImage
                    buildingKey={key}
                    level={1}
                    alt={config.name}
                    width={28}
                    height={28}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-roman-stone/80 text-xs font-semibold truncate">{config.name}</p>
                  <p className="text-roman-stone/40 text-[10px] truncate">
                    {Object.entries(cost).map(([k, v]) => `${RESOURCE_LABELS[k as ResourceKey]}: ${v}`).join(", ")}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
