import resourceProduction from "@/config/resourceProduction.json";
import { RESOURCE_KEYS } from "@/core/types/game";
import type { GameState, ResourceKey, Settlement } from "@/core/types/game";
import {
  getEffectiveMultipliers,
  getSettlementFoodConsumption,
} from "@/features/buildings/utils/buildingUtils";
import { getArmyFoodConsumption } from "@/features/military/utils/armyUtils";
import { getAgreementTradeBonus } from "@/features/military/utils/tradeBonusUtils";
import { getAgreementRate } from "@/features/trading/utils/tradeAgreementUtils";
import { getDebtInfluenceDrain } from "@/features/trading/utils/tradingUtils";
import { getViciBonus } from "@/features/vici/utils/vicusBonusUtils";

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

// Kolik z hrubé produkce sídla tvoří (nebo by tvořil) vicus s daným bonusem
export function getBonusProduction(
  settlement: Settlement,
  key: ResourceKey,
  bonus: number
): number {
  const production = getSettlementProduction(settlement, key);
  return (production / (1 + getViciBonus(settlement, key))) * bonus;
}

// Produkce všech sídel za sekundu, u jídla snížená o spotřebu obyvatel a vojska
export function getProductionRate(
  settlements: Settlement[],
  key: ResourceKey,
  gameSpeed: number
): number {
  let rate = settlements.reduce((sum, s) => sum + getSettlementProduction(s, key), 0) * gameSpeed;
  if (key === "jidlo") {
    for (const settlement of settlements) {
      rate -=
        (getSettlementFoodConsumption(settlement.population) + getArmyFoodConsumption(settlement)) *
        gameSpeed;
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
  const bonus = getAgreementTradeBonus(settlements);
  const agreementRate = getAgreementRate(tradeAgreements, key, bonus) * gameSpeed;
  if (!isProduced) return agreementRate === 0 ? null : agreementRate;

  const debtDrain = key === "vliv" ? getDebtInfluenceDrain(debt) * gameSpeed : 0;
  return getProductionRate(settlements, key, gameSpeed) - debtDrain + agreementRate;
}
