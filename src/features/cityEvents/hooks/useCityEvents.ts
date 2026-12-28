"use client";

import { useGame } from "@/core/contexts/GameContext";
import { useGameTick } from "@/core/hooks/useGameTick";

/**
 * Herní smyčka městských událostí, jejich dočasných účinků a zaměření měst.
 * @param {boolean} pauseEvents - Události nepřicházejí a odpočet na rozhodnutí stojí (minihry).
 */
export function useCityEvents(pauseEvents = false) {
  const { updateCityEvents } = useGame();

  useGameTick((_, gameSpeed) => {
    updateCityEvents(gameSpeed, Math.random, !pauseEvents);
  });
}
