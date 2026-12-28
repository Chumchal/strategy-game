"use client";

import { useState } from "react";
import { Scale } from "lucide-react";
import { CITY_EVENT, CITY_EVENTS } from "@/config/cityEvents";
import { useGame } from "@/core/contexts/GameContext";
import { formatCountdown } from "@/features/military/utils/formatUtils";
import { CityEventDialog } from "./CityEventDialog";

// Pruh s čekající městskou událostí a odpočtem na rozhodnutí
export function CityEventBanner() {
  const { gameState } = useGame();
  const [isOpen, setIsOpen] = useState(false);
  const event = gameState?.cityEvent;
  const settlement = gameState?.settlements.find((s) => s.id === event?.settlementId);

  // Další událost se nesmí otevřít sama
  if (isOpen && !event) setIsOpen(false);
  if (!gameState || !event || !settlement) return null;

  const elapsed = 1 - event.secondsLeft / CITY_EVENT.decisionSeconds;

  return (
    <div className="border-roman-gold/30 bg-roman-gold/10 relative shrink-0 overflow-hidden border-b px-6 py-1.5">
      <div
        className="bg-roman-gold/10 absolute inset-y-0 left-0"
        style={{ width: `${Math.min(100, Math.max(0, elapsed * 100))}%` }}
      />
      <div className="relative flex items-center gap-3 text-sm">
        <Scale size={16} className="text-roman-gold" />
        <span className="text-roman-gold font-semibold">{CITY_EVENTS[event.id].title}</span>
        <span className="text-roman-stone/70 text-xs">
          {settlement.name} · rozhodni do {formatCountdown(event.secondsLeft)}
        </span>
        <button
          onClick={() => setIsOpen(true)}
          className="border-roman-gold/50 bg-roman-gold/15 text-roman-gold hover:bg-roman-gold/25 ml-auto border px-3 py-0.5 text-xs transition-colors"
        >
          Rozhodnout
        </button>
      </div>
      {isOpen && (
        <CityEventDialog
          event={event}
          settlement={settlement}
          gameState={gameState}
          onClose={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
