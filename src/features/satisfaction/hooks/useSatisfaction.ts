"use client";

import { useRef } from "react";
import { SATISFACTION } from "@/config/satisfaction";
import { useGame } from "@/core/contexts/GameContext";
import { useGameTick } from "@/core/hooks/useGameTick";

// Herní smyčka spokojenosti obyvatel, jejich odchodu a návratu
export function useSatisfaction() {
  const { updateSatisfaction, migratePopulation } = useGame();
  const elapsedRef = useRef(0);

  useGameTick((_, gameSpeed) => {
    updateSatisfaction(gameSpeed);

    elapsedRef.current += gameSpeed;
    if (elapsedRef.current < SATISFACTION.migrationInterval) return;
    elapsedRef.current -= SATISFACTION.migrationInterval;
    migratePopulation();
  });
}
