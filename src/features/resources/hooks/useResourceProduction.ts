"use client";

import { useGame } from "@/core/contexts/GameContext";
import { useGameTick } from "@/core/hooks/useGameTick";
import { useWholeAmounts } from "@/core/hooks/useWholeAmounts";
import type { ResourceAmounts } from "@/core/types/game";
import { getAgreementTradeBonus } from "@/features/military/utils/tradeBonusUtils";
import { applyTradeAgreements } from "@/features/trading/utils/tradeAgreementUtils";
import { AUTO_GROW_KEYS, getProductionRate } from "../utils/resourceRateUtils";

// Herní smyčka produkce surovin, spotřeby jídla a obchodních dohod
export function useResourceProduction() {
  const { updateResources } = useGame();
  const takeWhole = useWholeAmounts();

  useGameTick(({ settlements, resources, tradeAgreements = {} }, gameSpeed) => {
    const produced: ResourceAmounts = {};
    for (const key of AUTO_GROW_KEYS) {
      const whole = takeWhole(key, getProductionRate(settlements, key, gameSpeed));
      if (whole !== 0) produced[key] = whole;
    }

    const bonus = getAgreementTradeBonus(settlements);
    const delta = applyTradeAgreements(produced, resources, tradeAgreements, gameSpeed, bonus);
    if (Object.keys(delta).length > 0) updateResources(delta);
  });
}
