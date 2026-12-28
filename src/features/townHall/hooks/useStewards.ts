"use client";

import { useRef } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { useGameTick } from "@/core/hooks/useGameTick";

const RUN_EVERY_SECONDS = 5;

// Herní smyčka správců: každých pár sekund zkusí zadat jejich další stavbu
export function useStewards() {
  const { runStewards } = useGame();
  const ticks = useRef(0);

  useGameTick((state) => {
    ticks.current += 1;
    if (ticks.current % RUN_EVERY_SECONDS !== 0) return;
    if (state.settlements.some((s) => s.steward)) runStewards();
  });
}
