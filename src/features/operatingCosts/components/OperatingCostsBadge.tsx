import { getOperatingCostForBuilding } from "../utils/operatingCostsUtils";
import type { ResourceKey } from "@/core/types/game";

const RESOURCE_LABELS: Record<ResourceKey, string> = {
  jidlo: "Jídlo", drevo: "Dřevo", kamen: "Kámen", zelezo: "Železo",
  stribro: "Stříbro", zlato: "Zlato", vliv: "Vliv",
};

interface OperatingCostsBadgeProps {
  buildingKey: string;
  level: number;
}

export function OperatingCostsBadge({ buildingKey, level }: OperatingCostsBadgeProps) {
  const cost = getOperatingCostForBuilding(buildingKey, level);
  const entries = Object.entries(cost) as [ResourceKey, number][];
  if (entries.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
      <span className="text-red-400/60 text-[10px]">Provoz/min:</span>
      {entries.map(([key, value]) => (
        <span key={key} className="text-red-400/60 text-[10px]">
          -{value} {RESOURCE_LABELS[key]}
        </span>
      ))}
    </div>
  );
}
