"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import type { ResourceAmounts } from "@/core/types/game";
import { MINIGAMES_CONFIG } from "../config/minigamesConfig";
import { MINIGAMES } from "../registry";
import type { MinigameId, MinigameOutcome, MinigameStatus } from "../types";
import {
  getCooldownRemaining,
  getMinigameReward,
  getStakeLimits,
  isMinigameUnlocked,
} from "../utils/minigameAccess";

// Tento soubor je jediné místo, kde minihry čtou nebo mění stav hlavní hry

/**
 * Přehled všech miniher pro vybrané sídlo: zda jsou odemčené a kolik zbývá z cooldownu.
 * @returns {MinigameStatus[]} - Stav každé minihry; bez vybraného sídla prázdné pole.
 */
export function useMinigamesOverview(): MinigameStatus[] {
  const { gameState, selectedSettlement } = useGame();
  if (!gameState || !selectedSettlement) return [];

  const lastPlayedAt = gameState.minigames?.lastPlayedAt ?? {};
  return MINIGAMES.map((definition) => ({
    definition,
    rules: MINIGAMES_CONFIG[definition.id],
    unlocked: isMinigameUnlocked(definition.id, selectedSettlement.age),
    cooldownRemaining: getCooldownRemaining(definition.id, lastPlayedAt[definition.id]),
  }));
}

// Výsledek dohrané partie pro závěrečný dialog
interface FinishedGame {
  outcome: MinigameOutcome;
  reward: ResourceAmounts;
  stake: number;
}

/**
 * Most mezi partií minihry a hlavní hrou: start odečte sázku, finish připíše odměnu. Id partie
 * drží jen tato instance, takže po obnovení stránky se rozehraná partie nedá dokončit.
 * @param {MinigameId} gameId - Minihra, která se hraje.
 * @returns {object} - Rozsah sázky, zásoba suroviny, stav partie a akce start/finish.
 */
export function useMinigameSession(gameId: MinigameId) {
  const { gameState, selectedSettlement, startMinigame, finishMinigame } = useGame();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [finished, setFinished] = useState<FinishedGame | null>(null);

  const { resource } = MINIGAMES_CONFIG[gameId].stake;
  const available = gameState?.resources[resource] ?? 0;
  const session = gameState?.minigames?.session;
  const activeSession = sessionId !== null && session?.id === sessionId ? session : null;

  function start(stake: number) {
    if (!selectedSettlement) return;
    const id = crypto.randomUUID();
    setFinished(null);
    setSessionId(id);
    startMinigame(gameId, selectedSettlement.id, stake, id);
  }

  function finish(outcome: MinigameOutcome) {
    if (!activeSession) return;
    finishMinigame(activeSession.id, outcome);
    setFinished({
      outcome,
      reward: getMinigameReward(gameId, outcome, activeSession.stake),
      stake: activeSession.stake,
    });
    setSessionId(null);
  }

  // Návrat k výběru sázky po skončení partie
  function reset() {
    setFinished(null);
  }

  return {
    resource,
    available,
    stakeLimits: getStakeLimits(gameId, available),
    playing: activeSession !== null,
    finished,
    start,
    finish,
    reset,
  };
}
