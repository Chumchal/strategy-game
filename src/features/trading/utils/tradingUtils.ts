import type { Settlement } from "@/core/types/game";
import { checkSettlementBuildingRequires } from "@/features/buildings/utils/buildingUtils";
import { TRADING_CONFIG } from "../config/tradingConfig";
import type { TradingLevel } from "../types";

function getBuildingLevel(settlement: Settlement, buildingKey: string): number {
  return settlement.buildings.find((b) => b.buildingKey === buildingKey)?.level ?? 0;
}

export function getMarketLevel(settlement: Settlement): TradingLevel {
  return Math.min(
    getBuildingLevel(settlement, TRADING_CONFIG.marketBuildingKey),
    3
  ) as TradingLevel;
}

export function canAccessBribes(settlement: Settlement): boolean {
  if (getMarketLevel(settlement) < TRADING_CONFIG.bribeMinMarketLevel) return false;
  return checkSettlementBuildingRequires([TRADING_CONFIG.bribeRequires], settlement.buildings);
}

export function canAccessLoans(settlement: Settlement): boolean {
  if (getMarketLevel(settlement) < TRADING_CONFIG.loanMinMarketLevel) return false;
  return checkSettlementBuildingRequires([TRADING_CONFIG.loanRequires], settlement.buildings);
}

export function getDebtInfluenceDrain(debt: number): number {
  return debt * TRADING_CONFIG.debtDrainPerUnit;
}

export function getPristavLevel(settlement: Settlement): number {
  return getBuildingLevel(settlement, TRADING_CONFIG.autoTradeBuildingKey);
}

export function canAccessAutoTrade(settlement: Settlement): boolean {
  return getPristavLevel(settlement) >= TRADING_CONFIG.autoTradeMinLevel;
}
