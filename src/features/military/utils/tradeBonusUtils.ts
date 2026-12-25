import type { Settlement } from "@/core/types/game";
import { canAccessAutoTrade } from "@/features/trading/utils/tradingUtils";
import { getTradeBonus } from "./threatUtils";

// Bonus obchodních dohod: dohody jsou společné, platí nejbezpečnější cesty ze sídla s přístavem
export function getAgreementTradeBonus(settlements: Settlement[]): number {
  return settlements
    .filter(canAccessAutoTrade)
    .reduce((best, s) => Math.max(best, getTradeBonus(s)), 0);
}
