import { getBuildingConfig } from "@/features/buildings/utils/buildingUtils";
import type { BuildingRequires, SettlementBuildingRequirement } from "@/features/buildings/utils/buildingUtils";
import type { PlayerAge, SettlementBuilding } from "@/core/types/game";

interface UpgradeBlockedReasonsProps {
  requires?: BuildingRequires;
  settlementRequires?: SettlementBuildingRequirement[];
  levelRequiresMet: boolean;
  levelSettlementRequiresMet: boolean;
  minPlayerAge?: PlayerAge;
  levelPlayerAgeMet?: boolean;
  settlementBuildings?: SettlementBuilding[];
  className?: string;
}

export function UpgradeBlockedReasons({
  requires,
  settlementRequires,
  levelRequiresMet,
  levelSettlementRequiresMet,
  minPlayerAge,
  levelPlayerAgeMet = true,
  settlementBuildings,
  className = "text-[10px]",
}: UpgradeBlockedReasonsProps) {
  if (levelRequiresMet && levelSettlementRequiresMet && levelPlayerAgeMet) return null;

  const builtKeys = settlementBuildings
    ? new Set(settlementBuildings.map((b) => b.buildingKey))
    : null;

  return (
    <div className="flex flex-col gap-0.5">
      {requires && requires.map((item, i) => {
        const keys = Array.isArray(item) ? item : [item];
        if (builtKeys && keys.some((k) => builtKeys.has(k))) return null;
        const label = keys.map((k) => getBuildingConfig(k)?.name ?? k).join(" nebo ");
        return (
          <span key={i} className={`${className} text-red-400/70 leading-tight`}>
            Chybí: {label}
          </span>
        );
      })}
      {settlementRequires && settlementRequires.map(({ buildingKey, minCount = 1, minLevel = 1 }) => {
        const currentCount = settlementBuildings
          ? settlementBuildings.filter((b) => b.buildingKey === buildingKey && b.level >= minLevel).length
          : 0;
        const missing = minCount - currentCount;
        if (missing <= 0) return null;
        const name = getBuildingConfig(buildingKey)?.name ?? buildingKey;
        const label = `${name}${missing > 1 ? ` ×${missing}` : ""}${minLevel > 1 ? ` (úr. ${minLevel}+)` : ""}`;
        return (
          <span key={buildingKey} className={`${className} text-red-400/70 leading-tight`}>
            Chybí: {label}
          </span>
        );
      })}
      {minPlayerAge && !levelPlayerAgeMet && (
        <span className={`${className} text-red-400/70 leading-tight`}>
          Vyžaduje věk hráče: {minPlayerAge}
        </span>
      )}
    </div>
  );
}
