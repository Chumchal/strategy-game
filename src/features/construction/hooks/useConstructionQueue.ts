"use client";

import { useEffect } from "react";
import { useGame } from "@/core/contexts/GameContext";

export function useConstructionQueue() {
  const { gameState, completeConstruction } = useGame();

  useEffect(() => {
    const interval = setInterval(() => {
      if (!gameState) return;
      const now = Date.now();
      for (const c of gameState.constructions) {
        const elapsed = (now - new Date(c.startedAt).getTime()) / 1000;
        if (elapsed >= c.duration) {
          completeConstruction(c.id);
        }
      }
    }, 500);
    return () => clearInterval(interval);
  }, [gameState, completeConstruction]);
}
