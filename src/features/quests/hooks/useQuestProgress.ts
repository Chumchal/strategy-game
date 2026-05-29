"use client";

import { useEffect, useRef } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { getQuestsForAge, isUnlockConditionMet } from "@/features/quests/utils/questUtils";
import { PLAYER_AGE_TO_AGE } from "@/core/types/game";

export function useQuestProgress() {
  const { gameState, activateQuest, addMessage } = useGame();
  const ref = useRef({ gameState, activateQuest, addMessage });

  useEffect(() => {
    ref.current = { gameState, activateQuest, addMessage };
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const { gameState: state, activateQuest: activate, addMessage: addMsg } = ref.current;
      if (!state) return;
      const ageQuests = getQuestsForAge(PLAYER_AGE_TO_AGE[state.age]);
      for (const config of ageQuests) {
        const progress = state.quests.find((p) => p.questId === config.id);
        if (progress?.status !== "locked") continue;
        if (isUnlockConditionMet(config, state)) {
          activate(config.id);
          if (config.message) {
            addMsg(config.message);
          }
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);
}
