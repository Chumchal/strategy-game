"use client";

import type { Settlement } from "@/core/types/game";

interface SettlementLinkProps {
  settlement: Settlement;
  onOpen: (settlementId: string) => void;
}

// Název a věk podsídla; kliknutí na název do něj přejde
export function SettlementLink({ settlement, onOpen }: SettlementLinkProps) {
  return (
    <span className="text-sm">
      <button
        onClick={() => onOpen(settlement.id)}
        title={`Přejít do sídla ${settlement.name}`}
        className="text-roman-gold cursor-pointer font-semibold underline decoration-dotted underline-offset-4 hover:decoration-solid"
      >
        {settlement.name}
      </button>
      <span className="text-roman-stone/50 ml-1.5 text-xs">{settlement.age}</span>
    </span>
  );
}
