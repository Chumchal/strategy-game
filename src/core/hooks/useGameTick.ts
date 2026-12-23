"use client";

import { useEffect, useRef } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { useSettings } from "@/core/contexts/SettingsContext";
import type { GameState } from "@/core/types/game";
import type { GameSpeed } from "@/core/types/settings";

const TICK_INTERVAL_MS = 1000;

/**
 * Každou sekundu zavolá herní smyčku s aktuálním stavem. Interval se při změnách stavu nerestartuje.
 * @param {Function} onTick - Smyčka; dostává aktuální stav hry a rychlost hry.
 */
export function useGameTick(onTick: (state: GameState, gameSpeed: GameSpeed) => void) {
  const { gameState, hasActiveGame } = useGame();
  const { gameSpeed } = useSettings().settings;
  const latestRef = useRef({ onTick, gameState, gameSpeed });

  useEffect(() => {
    latestRef.current = { onTick, gameState, gameSpeed };
  });

  useEffect(() => {
    if (!hasActiveGame) return;
    const interval = setInterval(() => {
      const latest = latestRef.current;
      if (latest.gameState) latest.onTick(latest.gameState, latest.gameSpeed);
    }, TICK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [hasActiveGame]);
}
