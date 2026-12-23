import type { ResourceKey } from "@/core/types/game";
import { RESOURCE_LABELS } from "@/shared/constants/labels";

const RESOURCE_COLORS: Record<ResourceKey, string> = {
  jidlo: "bg-green-800/50 text-green-300",
  drevo: "bg-amber-800/50 text-amber-300",
  kamen: "bg-stone-700/50 text-stone-300",
  zelezo: "bg-blue-800/50 text-blue-300",
  stribro: "bg-slate-700/50 text-slate-300",
  zlato: "bg-yellow-700/50 text-yellow-300",
  vliv: "bg-purple-800/50 text-purple-300",
};

// Barevné odznaky surovin, např. těch, které ovlivňuje budova
export function ResourceBadges({
  resources,
  className = "",
}: {
  resources: ResourceKey[];
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap gap-1 ${className}`}>
      {resources.map((r) => (
        <span key={r} className={`rounded px-1.5 py-0.5 text-xs ${RESOURCE_COLORS[r]}`}>
          {RESOURCE_LABELS[r]}
        </span>
      ))}
    </div>
  );
}
