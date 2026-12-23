"use client";

import { useRef } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { useGameTick } from "@/core/hooks/useGameTick";
import { getQuestsByStatus, isUnlockConditionMet } from "@/features/quests/utils/questUtils";

const DEFAULT_UNLOCK_DELAY_S = 10;

// Herní smyčka odemykání úkolů; prodleva běží v reálném čase od prvního splnění podmínky
export function useQuestProgress() {
  const { activateQuest, addMessage } = useGame();
  const unlockTimesRef = useRef<Map<string, number>>(new Map());

  useGameTick((state) => {
    const unlockTimes = unlockTimesRef.current;
    const now = Date.now();

    for (const quest of getQuestsByStatus(state, "locked")) {
      if (!isUnlockConditionMet(quest, state)) {
        unlockTimes.delete(quest.id);
        continue;
      }
      const firstMet = unlockTimes.get(quest.id);
      if (firstMet === undefined) {
        unlockTimes.set(quest.id, now);
      } else if (now - firstMet >= (quest.unlockDelay ?? DEFAULT_UNLOCK_DELAY_S) * 1000) {
        unlockTimes.delete(quest.id);
        activateQuest(quest.id);
        if (quest.message) addMessage(quest.message);
      }
    }
  });
}
