"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { PlayerAgePanel } from "@/features/age/components/PlayerAgePanel";
import { BuildingsSidebarSection } from "@/features/buildings/components/sidebar/BuildingsSidebarSection";
import { EventLogPanel } from "@/features/events/components/EventLogPanel";
import { MessageDialog } from "@/features/events/components/MessageDialog";
import { useOpenMessage } from "@/features/events/hooks/useOpenMessage";
import { MilitaryPanel } from "@/features/military";
import { QuestPanel } from "@/features/quests/components/QuestPanel";
import { SettlementsSidebarSection } from "@/features/settlements/components/SettlementsSidebarSection";
import { getMarketLevel, TradingIcons } from "@/features/trading";
import { SIDEBAR_WIDTH } from "@/shared/constants/layout";
import { AccordionSection } from "@/shared/ui/AccordionSection";
import { SidebarNav } from "./SidebarNav";
import type { SidebarPanel } from "./SidebarNav";

export function PlayerSidebar() {
  const { gameState, selectedSettlement } = useGame();
  const [activePanel, setActivePanel] = useState<SidebarPanel | null>(null);
  const [openMessageId, setOpenMessageId] = useOpenMessage(gameState?.messages);

  if (!gameState) return null;

  const showTrading = !!selectedSettlement && getMarketLevel(selectedSettlement) > 0;

  return (
    <>
      <div
        className="bg-roman-dark-lighter border-roman-stone-dark/40 scrollbar-hide flex [scrollbar-width:none] flex-col overflow-y-auto border-r [&::-webkit-scrollbar]:hidden"
        style={{ width: SIDEBAR_WIDTH, minWidth: SIDEBAR_WIDTH }}
      >
        <SidebarNav
          gameState={gameState}
          activePanel={activePanel}
          onTogglePanel={(panel) => setActivePanel((v) => (v === panel ? null : panel))}
        />

        {showTrading && (
          <div className="border-roman-stone-dark/40 border-b p-2">
            <TradingIcons />
          </div>
        )}

        <AccordionSection title="Sídla">
          <SettlementsSidebarSection />
        </AccordionSection>
        <BuildingsSidebarSection />
        <AccordionSection title="Věk hráče">
          <PlayerAgePanel />
        </AccordionSection>
      </div>

      {/* Dialog zprávy — vždy přítomen, aby auto-open fungoval i při zavřeném panelu */}
      {openMessageId !== null && (
        <MessageDialog
          messageId={openMessageId}
          onSelect={setOpenMessageId}
          onClose={() => setOpenMessageId(null)}
        />
      )}

      {/* Flyout panely vedle sidebaru, Vojsko jako dialogové okno */}
      {activePanel === "messages" && (
        <EventLogPanel onClose={() => setActivePanel(null)} onOpenMessage={setOpenMessageId} />
      )}
      {activePanel === "quests" && <QuestPanel onClose={() => setActivePanel(null)} />}
      {activePanel === "military" && <MilitaryPanel onClose={() => setActivePanel(null)} />}
    </>
  );
}
