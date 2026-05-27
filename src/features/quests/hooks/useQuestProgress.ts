"use client";

import { useEffect, useRef } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { getQuestsForAge, isUnlockConditionMet } from "@/features/quests/utils/questUtils";

export function useQuestProgress() {
  const { gameState, activateQuest } = useGame();
  const ref = useRef({ gameState, activateQuest });

  useEffect(() => {
    ref.current = { gameState, activateQuest };
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const { gameState: state, activateQuest: activate } = ref.current;
      if (!state) return;
      const ageQuests = getQuestsForAge(state.age);
      for (const config of ageQuests) {
        const progress = state.quests.find((p) => p.questId === config.id);
        if (progress?.status !== "locked") continue;
        if (isUnlockConditionMet(config, state)) {
          activate(config.id);
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);
}
