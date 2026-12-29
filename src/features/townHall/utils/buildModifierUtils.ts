import { MAX_BUILD_DISCOUNT } from "@/config/architect";
import type { GameState, ResourceAmounts, Settlement } from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import {
  getArchitectStats,
  getStewardRank,
  getStewardTrait,
  isArchitectWorkingIn,
} from "./townHallUtils";

// Slevy z ceny a doby stavby (0.1 = −10 %)
export interface BuildDiscounts {
  cost: number;
  time: number;
}

/**
 * Sečte slevy, které v sídle platí na stavby a vylepšení.
 * @param {GameState} state - Aktuální stav hry.
 * @param {Settlement} settlement - Sídlo, ve kterém se staví.
 * @param {boolean} bySteward - Zda stavbu zadává správce sídla; jen pak platí i jeho slevy.
 * @returns {BuildDiscounts} - Slevy omezené na MAX_BUILD_DISCOUNT.
 */
export function getBuildDiscounts(
  state: GameState,
  settlement: Settlement,
  bySteward = false
): BuildDiscounts {
  let cost = 0;
  let time = 0;
  if (isArchitectWorkingIn(state, settlement.id)) {
    const stats = getArchitectStats(state.architect?.specialty);
    cost += stats.costDiscount;
    time += stats.timeDiscount;
  }
  if (bySteward && settlement.steward) {
    const trait = getStewardTrait(settlement.steward);
    cost += (trait?.costDiscount ?? 0) + getStewardRank(settlement.steward).costDiscount;
    time += trait?.timeDiscount ?? 0;
  }
  return {
    cost: Math.min(cost, MAX_BUILD_DISCOUNT.cost),
    time: Math.min(time, MAX_BUILD_DISCOUNT.time),
  };
}

// Cena po slevě zaokrouhlená nahoru na celé suroviny
export function applyCostDiscount(cost: ResourceAmounts, discount: number): ResourceAmounts {
  if (discount === 0) return cost;
  return Object.fromEntries(
    getResourceEntries(cost).map(([key, amount]) => [
      key,
      // Malý odečet, aby nepřesnost násobení nepřidala celou jednotku
      Math.ceil(amount * (1 - discount) - 1e-6),
    ])
  );
}
