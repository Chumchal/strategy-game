import { getBuildingConfig } from "@/features/buildings/utils/buildingUtils";
import type { BuildingRequires, SettlementBuildingRequirement } from "@/features/buildings/utils/buildingUtils";
import type { PlayerAge } from "@/core/types/game";

interface UpgradeBlockedReasonsProps {
  requires?: BuildingRequires;
  settlementRequires?: SettlementBuildingRequirement[];
  levelRequiresMet: boolean;
  levelSettlementRequiresMet: boolean;
  minPlayerAge?: PlayerAge;
  levelPlayerAgeMet?: boolean;
}

export function UpgradeBlockedReasons({
  requires,
  settlementRequires,
  levelRequiresMet,
  levelSettlementRequiresMet,
  minPlayerAge,
  levelPlayerAgeMet = true,
}: UpgradeBlockedReasonsProps) {
  if (levelRequiresMet && levelSettlementRequiresMet && levelPlayerAgeMet) return null;

  return (
    <div className="flex flex-col gap-0.5">
      {requires && !levelRequiresMet && requires.map((item, i) => {
        const keys = Array.isArray(item) ? item : [item];
        const label = keys.map((k) => getBuildingConfig(k)?.name ?? k).join(" nebo ");
        return (
          <span key={i} className="text-[10px] text-red-400/70 leading-tight">
            Chybí: {label}
          </span>
        );
      })}
      {settlementRequires && !levelSettlementRequiresMet && settlementRequires.map(({ buildingKey, minCount = 1, minLevel = 1 }) => {
        const name = getBuildingConfig(buildingKey)?.name ?? buildingKey;
        const label = `${name}${minCount > 1 ? ` ×${minCount}` : ""}${minLevel > 1 ? ` (úr. ${minLevel}+)` : ""}`;
        return (
          <span key={buildingKey} className="text-[10px] text-red-400/70 leading-tight">
            Chybí: {label}
          </span>
        );
      })}
      {minPlayerAge && !levelPlayerAgeMet && (
        <span className="text-[10px] text-red-400/70 leading-tight">
          Vyžaduje věk hráče: {minPlayerAge}
        </span>
      )}
    </div>
  );
}
