"use client";

import { useGame } from "@/core/contexts/GameContext";
import { getQuestsForAge, canCompleteQuest, checkObjectiveMet, countBuildings, getTotalPopulation } from "@/features/quests/utils/questUtils";
import type { QuestObjective } from "../types";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import type { ResourceKey } from "@/core/types/game";

const SIDEBAR_WIDTH = 280;
const HEADER_HEIGHT = 64;
const FLYOUT_WIDTH = 360;

function ObjectiveRow({ obj, gameState }: { obj: QuestObjective; gameState: NonNullable<ReturnType<typeof useGame>["gameState"]> }) {
  const met = checkObjectiveMet(obj, gameState);

  let label = "";
  let progress = "";

  switch (obj.type) {
    case "build": {
      const current = countBuildings(gameState, obj.buildingKey, obj.minLevel);
      label = `Postav ${obj.buildingKey} (úroveň ≥${obj.minLevel}) × ${obj.count}`;
      progress = `${current}/${obj.count}`;
      break;
    }
    case "have_resource": {
      const current = Math.floor(gameState.resources[obj.resource] ?? 0);
      label = `Zásoby: ${RESOURCE_LABELS[obj.resource] ?? obj.resource} ≥ ${obj.amount}`;
      progress = `${current}/${obj.amount}`;
      break;
    }
    case "pay_resource":
      label = `Zaplať: ${RESOURCE_LABELS[obj.resource] ?? obj.resource} ${obj.amount}`;
      progress = `${Math.floor(gameState.resources[obj.resource] ?? 0)} dostupné`;
      break;
    case "population": {
      const pop = getTotalPopulation(gameState);
      const current = pop[obj.cls];
      const cls = obj.cls === "otroci" ? "Otroci" : obj.cls === "plebejci" ? "Plebejci" : "Patricijové";
      label = `Populace: ${cls} ≥ ${obj.amount}`;
      progress = `${current}/${obj.amount}`;
      break;
    }
    case "settlements": {
      const current = gameState.settlements.filter((s) => s.age === obj.age).length;
      label = `Sídla věku ${obj.age}: ${obj.count}`;
      progress = `${current}/${obj.count}`;
      break;
    }
  }

  return (
    <div className="flex items-start gap-2">
      <span className={`mt-0.5 text-xs leading-none ${met ? "text-green-400" : "text-roman-stone-dark"}`}>
        {met ? "✓" : "○"}
      </span>
      <div className="flex-1 min-w-0">
        <span className={`text-xs ${met ? "text-roman-stone/60 line-through" : "text-roman-stone/80"}`}>
          {label}
        </span>
        <span className={`text-xs ml-1.5 ${met ? "text-green-400" : "text-roman-gold"}`}>
          ({progress})
        </span>
      </div>
    </div>
  );
}

export function QuestPanel({ onClose }: { onClose: () => void }) {
  const { gameState, completeQuest } = useGame();

  if (!gameState) return null;

  const ageQuests = getQuestsForAge(gameState.age);
  const activeQuests = ageQuests.filter((q) => {
    const progress = gameState.quests.find((p) => p.questId === q.id);
    return progress?.status === "active";
  });
  const completedQuests = ageQuests.filter((q) => {
    const progress = gameState.quests.find((p) => p.questId === q.id);
    return progress?.status === "completed";
  });

  const sortedActiveQuests = [
    ...activeQuests.filter((q) => canCompleteQuest(q.id, gameState)),
    ...activeQuests.filter((q) => !canCompleteQuest(q.id, gameState)),
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed top-0 right-0 bottom-0 z-40"
        style={{ left: SIDEBAR_WIDTH }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="bg-roman-dark-lighter border-roman-stone-dark/40 fixed bottom-0 z-50 flex flex-col border-r shadow-2xl"
        style={{ left: SIDEBAR_WIDTH, width: FLYOUT_WIDTH, top: HEADER_HEIGHT }}
      >
        <div className="border-roman-stone-dark/30 flex items-center justify-between border-b px-4 py-3">
          <h3 className="text-roman-stone text-xs uppercase tracking-wider">Úkoly epochy – {gameState.age}</h3>
          <button
            onClick={onClose}
            className="text-roman-stone-dark hover:text-roman-stone text-base leading-none"
            aria-label="Zavřít"
          >
            ×
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {activeQuests.length > 0 && (
            <div className="p-3 flex flex-col gap-3">
              {sortedActiveQuests.map((q) => {
                const ready = canCompleteQuest(q.id, gameState);
                const rewardEntries = Object.entries(q.reward).filter(([, v]) => v && v > 0);
                return (
                  <div key={q.id} className="border border-roman-stone-dark/30 p-2.5 flex flex-col gap-2">
                    <div>
                      <p className="text-roman-stone text-sm font-medium">{q.title}</p>
                      <p className="text-roman-stone/50 text-xs mt-0.5">{q.description}</p>
                    </div>
                    <div className="flex flex-col gap-1">
                      {q.objectives.map((obj, i) => (
                        <ObjectiveRow key={i} obj={obj} gameState={gameState} />
                      ))}
                    </div>
                    {rewardEntries.length > 0 && (
                      <div className="text-xs text-roman-stone-dark">
                        Odměna:{" "}
                        {rewardEntries
                          .map(([k, v]) => `${v} ${RESOURCE_LABELS[k as ResourceKey] ?? k}`)
                          .join(", ")}
                      </div>
                    )}
                    <button
                      onClick={() => completeQuest(q.id)}
                      disabled={!ready}
                      className={`mt-0.5 py-1 px-3 text-xs font-medium border transition-colors ${
                        ready
                          ? "bg-roman-gold/20 border-roman-gold/60 text-roman-gold hover:bg-roman-gold/30 cursor-pointer"
                          : "bg-roman-dark border-roman-stone-dark/20 text-roman-stone-dark cursor-not-allowed"
                      }`}
                    >
                      Dokončit a získat odměnu
                    </button>
                  </div>
                );
              })}
            </div>
          )}
          {activeQuests.length === 0 && completedQuests.length === 0 && (
            <p className="p-4 text-roman-stone/40 text-xs">Žádné aktivní úkoly.</p>
          )}
          {completedQuests.length > 0 && (
            <>
              {activeQuests.length > 0 && (
                <div className="border-t border-roman-stone-dark/30 mx-3" />
              )}
              <div className="p-3 flex flex-col gap-1.5">
                <p className="text-roman-stone-dark text-xs uppercase tracking-wider mb-1">Splněné</p>
                {completedQuests.map((q) => (
                  <div key={q.id} className="flex items-center gap-2 opacity-50">
                    <span className="text-green-600 text-xs">✓</span>
                    <span className="text-roman-stone/60 text-xs">{q.title}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
