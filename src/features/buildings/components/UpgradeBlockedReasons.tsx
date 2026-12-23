import type { SettlementBuilding } from "@/core/types/game";
import { getMissingRequirements } from "@/features/buildings/utils/buildingLabels";
import type { UpgradeStatus } from "@/features/buildings/utils/buildingUtils";
import { MissingRequirements } from "./MissingRequirements";

interface UpgradeBlockedReasonsProps {
  status: UpgradeStatus;
  settlementBuildings: SettlementBuilding[];
  className?: string;
}

// Výpis nesplněných podmínek pro vylepšení budovy
export function UpgradeBlockedReasons({
  status: { nextLevelConfig, playerAgeMet },
  settlementBuildings,
  className,
}: UpgradeBlockedReasonsProps) {
  if (!nextLevelConfig) return null;

  const reasons = getMissingRequirements(nextLevelConfig, settlementBuildings);
  if (nextLevelConfig.minPlayerAge && !playerAgeMet) {
    reasons.push(`Vyžaduje věk hráče: ${nextLevelConfig.minPlayerAge}`);
  }
  return <MissingRequirements reasons={reasons} className={className} />;
}
