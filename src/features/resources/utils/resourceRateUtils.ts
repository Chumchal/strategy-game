import resourceProduction from "@/config/resourceProduction.json";
import { RESOURCE_KEYS } from "@/core/types/game";
import type { GameState, ResourceKey, Settlement } from "@/core/types/game";
import {
  getEffectiveMultipliers,
  getSettlementFoodConsumption,
} from "@/features/buildings/utils/buildingUtils";
import { getAgreementRate } from "@/features/trading/utils/tradeAgreementUtils";
import { getDebtInfluenceDrain } from "@/features/trading/utils/tradingUtils";

const PRODUCTION = resourceProduction as Record<
  ResourceKey,
  { baseRate: number | null; autoGrow: boolean }
>;

// Suroviny, které se samy produkují
export const AUTO_GROW_KEYS = RESOURCE_KEYS.filter(
  (key) => PRODUCTION[key].autoGrow && PRODUCTION[key].baseRate !== null
);

// Hrubá produkce jednoho sídla za sekundu při rychlosti 1x
export function getSettlementProduction(settlement: Settlement, key: ResourceKey): number {
  return (PRODUCTION[key].baseRate ?? 0) * (getEffectiveMultipliers(settlement)[key] ?? 1);
}

// Produkce všech sídel za sekundu, u jídla snížená o spotřebu obyvatel
export function getProductionRate(
  settlements: Settlement[],
  key: ResourceKey,
  gameSpeed: number
): number {
  let rate = settlements.reduce((sum, s) => sum + getSettlementProduction(s, key), 0) * gameSpeed;
  if (key === "jidlo") {
    for (const settlement of settlements) {
      rate -= getSettlementFoodConsumption(settlement.population) * gameSpeed;
    }
  }
  return rate;
}

// Celková změna suroviny za sekundu pro zobrazení: produkce, dluh a obchodní dohody
export function getDisplayedRate(
  { settlements, debt = 0, tradeAgreements = {} }: GameState,
  key: ResourceKey,
  gameSpeed: number
): number | null {
  const isProduced = AUTO_GROW_KEYS.includes(key);
  const agreementRate = getAgreementRate(tradeAgreements, key) * gameSpeed;
  if (!isProduced) return agreementRate === 0 ? null : agreementRate;

  const debtDrain = key === "vliv" ? getDebtInfluenceDrain(debt) * gameSpeed : 0;
  return getProductionRate(settlements, key, gameSpeed) - debtDrain + agreementRate;
}
