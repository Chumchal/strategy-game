"use client";

import { useGame } from "@/core/contexts/GameContext";
import { useSettings } from "@/core/contexts/SettingsContext";
import { ATTACK_LEVELS } from "@/config/military";
import { useGameTick } from "@/core/hooks/useGameTick";

/**
 * Herní smyčka vojska: nábor, bezpečnost sídel, výpravy, posádky a útoky.
 * @param {boolean} pauseThreats - Nové útoky nezačnou (např. během miniher); ohlášené doběhnou.
 */
export function useMilitary(pauseThreats = false) {
  const { updateMilitary } = useGame();
  const { settings } = useSettings();
  const level = settings.attackLevel ?? (settings.attacksDisabled ? "off" : "normal");
  const { frequency, strength } = ATTACK_LEVELS[level];
  const newThreats = !pauseThreats && frequency > 0;

  useGameTick((_, gameSpeed) => {
    updateMilitary(gameSpeed, Math.random, {
      newThreats,
      frequency,
      strength,
      legateRaids: !pauseThreats,
    });
  });
}
