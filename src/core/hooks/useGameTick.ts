"use client";

import { useEffect, useRef } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { useSettings } from "@/core/contexts/SettingsContext";
import type { GameState } from "@/core/types/game";
import type { GameSpeed } from "@/core/types/settings";

const TICK_INTERVAL_MS = 1000;

// Smyčky se stejným intervalem sdílejí časovač: jejich změny stavu React vykreslí najednou
interface Ticker {
  timer: ReturnType<typeof setInterval>;
  callbacks: Set<() => void>;
}
const tickers = new Map<number, Ticker>();

function runCallbacks(callbacks: Set<() => void>) {
  for (const callback of callbacks) {
    try {
      callback();
    } catch (error) {
      // Chyba jedné smyčky nesmí zastavit ostatní
      reportError(error);
    }
  }
}

// Zařadí smyčku ke společnému časovači; vrací funkci, která ji zase odebere
function subscribeTick(intervalMs: number, callback: () => void): () => void {
  let ticker = tickers.get(intervalMs);
  if (!ticker) {
    const callbacks = new Set<() => void>();
    ticker = { callbacks, timer: setInterval(() => runCallbacks(callbacks), intervalMs) };
    tickers.set(intervalMs, ticker);
  }
  const { callbacks, timer } = ticker;
  callbacks.add(callback);
  return () => {
    callbacks.delete(callback);
    if (callbacks.size > 0) return;
    clearInterval(timer);
    tickers.delete(intervalMs);
  };
}

/**
 * Pravidelně volá herní smyčku s aktuálním stavem. Interval se při změnách stavu nerestartuje,
 * jinak by ho ostatní smyčky odkládaly a na pomalejším počítači by nikdy nedoběhl.
 * @param {Function} onTick - Smyčka; dostává aktuální stav hry a rychlost hry.
 * @param {number} intervalMs - Jak často smyčku volat, výchozí je jedna sekunda.
 */
export function useGameTick(
  onTick: (state: GameState, gameSpeed: GameSpeed) => void,
  intervalMs = TICK_INTERVAL_MS
) {
  const { gameState, hasActiveGame } = useGame();
  const { gameSpeed } = useSettings().settings;
  const latestRef = useRef({ onTick, gameState, gameSpeed });

  useEffect(() => {
    latestRef.current = { onTick, gameState, gameSpeed };
  });

  useEffect(() => {
    if (!hasActiveGame) return;
    return subscribeTick(intervalMs, () => {
      const latest = latestRef.current;
      if (latest.gameState) latest.onTick(latest.gameState, latest.gameSpeed);
    });
  }, [hasActiveGame, intervalMs]);
}
