"use client";

import { useEffect, useRef } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { useSettings } from "@/core/contexts/SettingsContext";
import { getDebtInfluenceDrain } from "../utils/tradingUtils";

export function useDebtDrain() {
  const { hasActiveGame, updateResources, gameState } = useGame();
  const { settings } = useSettings();

  const debtRef = useRef(gameState?.debt ?? 0);
  const gameSpeedRef = useRef(settings.gameSpeed);
  const hasActiveGameRef = useRef(hasActiveGame);
  const accRef = useRef(0);

  useEffect(() => { debtRef.current = gameState?.debt ?? 0; }, [gameState?.debt]);
  useEffect(() => { gameSpeedRef.current = settings.gameSpeed; }, [settings.gameSpeed]);
  useEffect(() => { hasActiveGameRef.current = hasActiveGame; }, [hasActiveGame]);

  useEffect(() => {
    if (!hasActiveGame) return;

    const interval = setInterval(() => {
      if (!hasActiveGameRef.current || debtRef.current <= 0) return;

      const drainRate = getDebtInfluenceDrain(debtRef.current) * gameSpeedRef.current;
      const acc = accRef.current + drainRate;
      const whole = Math.floor(acc);
      accRef.current = acc - whole;

      if (whole > 0) {
        updateResources({ vliv: -whole });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [hasActiveGame, updateResources]);
}
