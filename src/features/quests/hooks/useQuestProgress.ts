"use client";

import { useEffect, useRef } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { getQuestsForAge, isUnlockConditionMet } from "@/features/quests/utils/questUtils";

export function useQuestProgress() {
  const { gameState, activateQuest, addMessage } = useGame();
  const ref = useRef({ gameState, activateQuest, addMessage });
  const unlockTimesRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    ref.current = { gameState, activateQuest, addMessage };
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const { gameState: state, activateQuest: activate, addMessage: addMsg } = ref.current;
      if (!state) return;
      const ageQuests = getQuestsForAge(state.age);
      const now = Date.now();
      for (const config of ageQuests) {
        const progress = state.quests.find((p) => p.questId === config.id);
        if (progress?.status !== "locked") continue;
        const conditionMet = isUnlockConditionMet(config, state);
        if (conditionMet) {
          const delay = (config.unlockDelay ?? 10) * 1000;
          const firstMet = unlockTimesRef.current.get(config.id);
          if (firstMet === undefined) {
            unlockTimesRef.current.set(config.id, now);
          } else if (now - firstMet >= delay) {
            unlockTimesRef.current.delete(config.id);
            activate(config.id);
            if (config.message) {
              addMsg(config.message);
            }
          }
        } else {
          unlockTimesRef.current.delete(config.id);
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);
}
