"use client";

import { useGame } from "@/core/contexts/GameContext";
import { SidebarFlyout, SidebarFlyoutHeader } from "@/shared/layout/SidebarFlyout";
import { canCompleteQuest, getQuestsByStatus } from "../utils/questUtils";
import { ActiveQuestCard } from "./ActiveQuestCard";

const FLYOUT_WIDTH = 360;

export function QuestPanel({ onClose }: { onClose: () => void }) {
  const { gameState, completeQuest } = useGame();

  if (!gameState) return null;

  const activeQuests = getQuestsByStatus(gameState, "active");
  const completedQuests = getQuestsByStatus(gameState, "completed");

  // Splněné úkoly čekající na vyzvednutí odměny zobrazíme jako první
  const sortedActiveQuests = [
    ...activeQuests.filter((q) => canCompleteQuest(q.id, gameState)),
    ...activeQuests.filter((q) => !canCompleteQuest(q.id, gameState)),
  ];

  return (
    <SidebarFlyout width={FLYOUT_WIDTH} onClose={onClose}>
      <SidebarFlyoutHeader title={`Úkoly epochy – ${gameState.age}`} onClose={onClose} />
      <div className="flex-1 overflow-y-auto">
        {activeQuests.length > 0 && (
          <div className="flex flex-col gap-3 p-3">
            {sortedActiveQuests.map((q) => (
              <ActiveQuestCard
                key={q.id}
                quest={q}
                gameState={gameState}
                onComplete={completeQuest}
              />
            ))}
          </div>
        )}
        {activeQuests.length === 0 && completedQuests.length === 0 && (
          <p className="text-roman-stone/40 p-4 text-xs">Žádné aktivní úkoly.</p>
        )}
        {completedQuests.length > 0 && (
          <>
            {activeQuests.length > 0 && (
              <div className="border-roman-stone-dark/30 mx-3 border-t" />
            )}
            <div className="flex flex-col gap-1.5 p-3">
              <p className="text-roman-stone-dark mb-1 text-xs tracking-wider uppercase">Splněné</p>
              {completedQuests.map((q) => (
                <div key={q.id} className="flex items-center gap-2 opacity-50">
                  <span className="text-xs text-green-600">✓</span>
                  <span className="text-roman-stone/60 text-xs">{q.title}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </SidebarFlyout>
  );
}
