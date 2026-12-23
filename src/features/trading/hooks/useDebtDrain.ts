"use client";

import { useGame } from "@/core/contexts/GameContext";
import { useGameTick } from "@/core/hooks/useGameTick";
import { useWholeAmounts } from "@/core/hooks/useWholeAmounts";
import { getDebtInfluenceDrain } from "../utils/tradingUtils";

// Herní smyčka úbytku vlivu podle výše dluhu
export function useDebtDrain() {
  const { updateResources } = useGame();
  const takeWhole = useWholeAmounts();

  useGameTick(({ debt = 0 }, gameSpeed) => {
    if (debt <= 0) return;
    const whole = takeWhole("vliv", getDebtInfluenceDrain(debt) * gameSpeed);
    if (whole > 0) updateResources({ vliv: -whole });
  });
}
