"use client";

import { useEffect } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { getQuestsForAge, isUnlockConditionMet } from "@/features/quests/utils/questUtils";

export function useQuestProgress() {
  const { gameState, activateQuest } = useGame();

  useEffect(() => {
    const interval = setInterval(() => {
      if (!gameState) return;
      const ageQuests = getQuestsForAge(gameState.age);
      for (const config of ageQuests) {
        const progress = gameState.quests.find((p) => p.questId === config.id);
        if (progress?.status !== "locked") continue;
        if (isUnlockConditionMet(config, gameState)) {
          activateQuest(config.id);
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [gameState, activateQuest]);
}
