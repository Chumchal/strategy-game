"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { getQuestsForAge, canCompleteQuest, checkObjectiveMet, countBuildings, getTotalPopulation } from "@/features/quests/utils/questUtils";
import type { QuestObjective } from "@/config/quests";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import type { ResourceKey } from "@/core/types/game";
import { PLAYER_AGE_TO_AGE } from "@/core/types/game";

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

export function QuestPanel() {
  const { gameState, completeQuest } = useGame();
  const [isExpanded, setIsExpanded] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const handleOutsideClick = useCallback((e: MouseEvent) => {
    if (
      btnRef.current?.contains(e.target as Node) ||
      panelRef.current?.contains(e.target as Node)
    ) {
      return;
    }
    setIsExpanded(false);
  }, []);

  useEffect(() => {
    if (isExpanded) {
      document.addEventListener("mousedown", handleOutsideClick);
    } else {
      document.removeEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isExpanded, handleOutsideClick]);

  if (!gameState) return null;

  const ageQuests = getQuestsForAge(PLAYER_AGE_TO_AGE[gameState.age]);
  const activeQuests = ageQuests.filter((q) => {
    const progress = gameState.quests.find((p) => p.questId === q.id);
    return progress?.status === "active";
  });
  const completedQuests = ageQuests.filter((q) => {
    const progress = gameState.quests.find((p) => p.questId === q.id);
    return progress?.status === "completed";
  });

  const activeCount = activeQuests.length;

  return (
    <>
      {isExpanded && (
        <div
          ref={panelRef}
          className="fixed bottom-14 right-16 z-50 w-80 bg-roman-dark-lighter border border-roman-stone-dark/40 flex flex-col max-h-[70vh]"
        >
          <div className="px-4 pt-3 pb-2 border-b border-roman-stone-dark/30">
            <h3 className="text-roman-stone text-xs uppercase tracking-wider">Úkoly epochy – {gameState.age}</h3>
          </div>
          <div className="flex-1 overflow-y-auto">
            {activeQuests.length > 0 && (
              <div className="p-3 flex flex-col gap-3">
                {activeQuests.map((q) => {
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
      )}
      <button
        ref={btnRef}
        onClick={() => setIsExpanded((v) => !v)}
        className={`fixed bottom-4 right-16 z-50 w-9 h-9 rounded-lg border flex items-center justify-center ${
          activeCount > 0
            ? "bg-amber-900/80 border-amber-600/40 text-amber-400"
            : "bg-roman-dark-lighter border-roman-stone-dark/40 text-roman-stone/40"
        }`}
        aria-label="Úkoly"
      >
        ⚑
        {activeCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-600 text-white text-[10px] flex items-center justify-center leading-none">
            {activeCount}
          </span>
        )}
      </button>
    </>
  );
}
