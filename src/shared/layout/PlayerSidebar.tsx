"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { lowerAge } from "@/core/types/game";
import type { Settlement } from "@/core/types/game";
import { FoundSettlementModal } from "@/features/settlements/components/FoundSettlementModal";
import { FoundingConditionsDialog } from "@/features/settlements/components/FoundingConditionsDialog";
import { PlayerAgePanel } from "@/features/age/components/AgeProgressPanel";
import { BuildingsSidebarSection } from "@/features/buildings/components/BuildingsSidebarSection";
import { checkSettlementFoundingRequirements } from "@/features/age/utils/ageUtils";
import settlementFoundingRequirements from "@/config/settlementFoundingRequirements.json";
import type { ResourceKey } from "@/core/types/game";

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

function SettlementNode({
  settlement,
  settlements,
  depth,
}: {
  settlement: Settlement;
  settlements: Settlement[];
  depth: number;
}) {
  const { gameState, selectedSettlement, selectSettlement, canFound, foundSettlement } = useGame();
  const [founding, setFounding] = useState(false);
  const [showConditions, setShowConditions] = useState(false);

  const isSelected = selectedSettlement?.id === settlement.id;
  const children = settlements.filter((s) => s.parentId === settlement.id);
  const childAge = lowerAge(settlement.age);
  const canFoundHere = canFound(settlement.id);

  const foundingCheck = childAge && gameState
    ? checkSettlementFoundingRequirements(childAge, settlement, gameState.resources, gameState.settlements)
    : null;
  const conditionsMet = foundingCheck?.met ?? false;

  return (
    <div style={{ paddingLeft: depth * 16 }}>
      <button
        onClick={() => selectSettlement(settlement.id)}
        className={`w-full text-left flex items-center gap-2 px-2 py-1.5 text-sm transition-colors ${
          isSelected
            ? "text-roman-gold font-semibold bg-roman-gold/10"
            : "text-roman-stone/80 hover:text-roman-stone hover:bg-roman-stone/5"
        }`}
      >
        <span className="text-roman-stone/40">📍</span>
        <span>{settlement.name}</span>
        <span className="text-roman-stone/40 text-xs ml-auto">({settlement.age})</span>
      </button>

      {children.map((child) => (
        <SettlementNode key={child.id} settlement={child} settlements={settlements} depth={depth + 1} />
      ))}

      {canFoundHere && childAge && (
        <div style={{ paddingLeft: 16 }} className="flex items-center gap-1">
          <button
            onClick={() => conditionsMet && setFounding(true)}
            disabled={!conditionsMet}
            className={`text-xs px-2 py-1 transition-colors ${
              conditionsMet
                ? "text-green-400 hover:text-green-300 cursor-pointer"
                : "text-roman-stone/30 cursor-not-allowed"
            }`}
          >
            + Nová {childAge}
          </button>
          <button
            onClick={() => setShowConditions(true)}
            className="text-roman-stone/40 hover:text-roman-stone/70 text-xs px-1 py-1 transition-colors cursor-pointer"
            title="Podmínky pro nové sídlo"
          >
            info
          </button>
        </div>
      )}

      {showConditions && childAge && foundingCheck && (
        <FoundingConditionsDialog
          childAge={childAge}
          details={foundingCheck.details}
          onClose={() => setShowConditions(false)}
        />
      )}

      {founding && childAge && (
        <FoundSettlementModal
          parentName={settlement.name}
          newAge={childAge}
          resourceCost={
            (settlementFoundingRequirements as Record<string, { resources?: Partial<Record<ResourceKey, number>> }>)[childAge]?.resources
          }
          onConfirm={(name) => {
            foundSettlement(settlement.id, name);
            setFounding(false);
          }}
          onCancel={() => setFounding(false)}
        />
      )}
    </div>
  );
}

function SettlementsSection() {
  const { gameState } = useGame();
  if (!gameState) return null;

  const { settlements } = gameState;
  const capital = settlements.find((s) => s.parentId === null);
  if (!capital) return null;

  return (
    <div className="py-2 overflow-y-auto">
      <SettlementNode settlement={capital} settlements={settlements} depth={0} />
    </div>
  );
}


export function PlayerSidebar() {
  const { gameState } = useGame();
  if (!gameState) return null;

  return (
    <div className="bg-roman-dark-lighter border-r border-roman-stone-dark/40 flex flex-col overflow-y-auto scrollbar-hide [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ width: 280, minWidth: 280 }}>
      <AccordionSection title="Sídla">
        <SettlementsSection />
      </AccordionSection>
      <AccordionSection title="Věk hráče">
        <PlayerAgePanel />
      </AccordionSection>
      <BuildingsSidebarSection />
    </div>
  );
}
