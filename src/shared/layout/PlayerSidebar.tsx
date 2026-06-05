"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { PlayerAgePanel } from "@/features/age/components/PlayerAgePanel";
import { BuildingsSidebarSection } from "@/features/buildings/components/BuildingsSidebarSection";
import { SettlementsSidebarSection } from "@/features/settlements/components/SettlementsSidebarSection";

function AccordionSection({ title, children }: { title: string; children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="border-b border-roman-stone-dark/40">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-roman-stone text-xs uppercase tracking-wider hover:bg-roman-stone/5 transition-colors"
      >
        <span>{title}</span>
        <span className="text-roman-stone/50">{isOpen ? "▾" : "▸"}</span>
      </button>
      {isOpen && children}
    </div>
  );
}


export function PlayerSidebar() {
  const { gameState } = useGame();
  if (!gameState) return null;

  return (
    <div className="bg-roman-dark-lighter border-r border-roman-stone-dark/40 flex flex-col overflow-y-auto scrollbar-hide [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ width: 280, minWidth: 280 }}>
      <AccordionSection title="Sídla">
        <SettlementsSidebarSection />
      </AccordionSection>
      <AccordionSection title="Věk hráče">
        <PlayerAgePanel />
      </AccordionSection>
      <BuildingsSidebarSection />
    </div>
  );
}
