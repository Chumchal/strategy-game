"use client";

import { useRef, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "@/core/contexts/GameContext";
import { PlayerAgePanel } from "@/features/age/components/PlayerAgePanel";
import { BuildingsSidebarSection } from "@/features/buildings/components/BuildingsSidebarSection";
import { SettlementsSidebarSection } from "@/features/settlements/components/SettlementsSidebarSection";
import { TradingIcons } from "@/features/trading";
import { getMarketLevel } from "@/features/trading";
import { getQuestsForAge, canCompleteQuest } from "@/features/quests";
import { EventLogPanel } from "@/features/events/components/EventLogPanel";
import { MessageDialog } from "@/features/events/components/MessageDialog";
import { QuestPanel } from "@/features/quests/components/QuestPanel";

function AccordionSection({ title, children }: { title: string; children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="border-roman-stone-dark/40 border-b">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="text-roman-stone hover:bg-roman-stone/5 flex w-full items-center justify-between px-4 py-3 text-xs tracking-wider uppercase transition-colors"
      >
        <span>{title}</span>
        <span className="text-roman-stone/50">{isOpen ? "▾" : "▸"}</span>
      </button>
      {isOpen && children}
    </div>
  );
}

export function PlayerSidebar() {
  const { gameState, selectedSettlement } = useGame();
  const router = useRouter();
  const [activePanel, setActivePanel] = useState<"messages" | "quests" | null>(null);
  const [openMessageId, setOpenMessageId] = useState<string | null>(null);
  const knownMessageIdsRef = useRef(new Set<string>());
  const messages = useMemo(() => gameState?.messages ?? [], [gameState?.messages]);

  // Auto-otevření dialogu při přidání nové nepřečtené zprávy s autoOpen === true
  useEffect(() => {
    const knownIds = knownMessageIdsRef.current;
    const newAutoOpen = messages.findLast((m) => !knownIds.has(m.id) && m.autoOpen && !m.read);
    knownMessageIdsRef.current = new Set(messages.map((m) => m.id));
    if (newAutoOpen) {
      setOpenMessageId(newAutoOpen.id);
    }
  }, [messages]);

  if (!gameState) return null;

  const unreadCount = messages.filter((m) => !m.read).length;

  const ageQuests = getQuestsForAge(gameState.age);
  const activeQuests = ageQuests.filter((q) => {
    const progress = gameState.quests.find((p) => p.questId === q.id);
    return progress?.status === "active";
  });
  const questActiveCount = activeQuests.length;
  const questReadyCount = activeQuests.filter((q) => canCompleteQuest(q.id, gameState)).length;

  const showTrading = !!selectedSettlement && getMarketLevel(selectedSettlement) > 0;

  const navBtnBase =
    "relative flex flex-1 flex-col items-center gap-1 py-2 text-xs border transition-colors";
  const navBtnIdle =
    "border-roman-stone-dark/40 text-roman-stone/60 hover:border-roman-gold/40 hover:text-roman-gold/80 hover:bg-roman-stone/5";
  const navBtnActive = "border-roman-gold/60 text-roman-gold bg-roman-gold/10";

  return (
    <>
      <div
        className="bg-roman-dark-lighter border-roman-stone-dark/40 scrollbar-hide flex flex-col overflow-y-auto border-r [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ width: 280, minWidth: 280 }}
      >
        {/* Sekce 1: Navigace */}
        <div className="border-roman-stone-dark/40 flex gap-1.5 border-b p-2">
          {/* Strom budov */}
          <button
            onClick={() => router.push("/tech-tree")}
            title="Strom budov"
            className={`${navBtnBase} ${navBtnIdle}`}
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z"
              />
            </svg>
            <span>Budovy</span>
          </button>

          {/* Správa (zprávy) */}
          <button
            onClick={() => setActivePanel((v) => (v === "messages" ? null : "messages"))}
            title="Správa – zprávy"
            className={`${navBtnBase} ${activePanel === "messages" ? navBtnActive : navBtnIdle}`}
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75"
              />
            </svg>
            <span>Správa</span>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-green-600 text-[10px] leading-none text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Úkoly */}
          <button
            onClick={() => setActivePanel((v) => (v === "quests" ? null : "quests"))}
            title="Úkoly"
            className={`${navBtnBase} ${activePanel === "quests" ? navBtnActive : navBtnIdle}`}
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5"
              />
            </svg>
            <span>Úkoly</span>
            {questReadyCount > 0 && (
              <span className="absolute -top-1 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-green-600 text-[10px] leading-none text-white">
                {questReadyCount}
              </span>
            )}
            {questActiveCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[10px] leading-none text-white">
                {questActiveCount}
              </span>
            )}
          </button>
        </div>

        {/* Sekce 2: Obchodování */}
        {showTrading && (
          <div className="border-roman-stone-dark/40 border-b p-2">
            <TradingIcons />
          </div>
        )}

        {/* Existující sekce */}
        <AccordionSection title="Sídla">
          <SettlementsSidebarSection />
        </AccordionSection>
        <BuildingsSidebarSection />
        <AccordionSection title="Věk hráče">
          <PlayerAgePanel />
        </AccordionSection>
      </div>

      {/* Dialog zprávy — vždy přítomen, aby auto-open fungoval i při zavřeném panelu */}
      {openMessageId !== null && messages.length > 0 && (
        <MessageDialog
          initialMessageId={openMessageId}
          onClose={() => setOpenMessageId(null)}
        />
      )}

      {/* Flyout panely vedle sidebaru */}
      {activePanel === "messages" && (
        <EventLogPanel
          onClose={() => setActivePanel(null)}
          onOpenMessage={(id) => setOpenMessageId(id)}
        />
      )}
      {activePanel === "quests" && (
        <QuestPanel onClose={() => setActivePanel(null)} />
      )}
    </>
  );
}
