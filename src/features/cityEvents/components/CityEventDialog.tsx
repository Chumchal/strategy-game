"use client";

import { CITY_EVENTS } from "@/config/cityEvents";
import { useGame } from "@/core/contexts/GameContext";
import type { ActiveCityEvent, GameState, Settlement } from "@/core/types/game";
import { formatCountdown } from "@/features/military/utils/formatUtils";
import { Modal } from "@/shared/ui/Modal";
import {
  describeChoice,
  getCityEventChoiceBlocker,
  getCityEventChoices,
} from "../utils/cityEventUtils";

interface CityEventDialogProps {
  event: ActiveCityEvent;
  settlement: Settlement;
  gameState: GameState;
  onClose: () => void;
}

// Popis městské události a volby s jejich cenou a následky
export function CityEventDialog({ event, settlement, gameState, onClose }: CityEventDialogProps) {
  const { resolveCityEvent } = useGame();
  const { title, text } = CITY_EVENTS[event.id];
  const choices = getCityEventChoices(event.id, settlement);
  const fallback = choices[choices.length - 1];

  return (
    <Modal
      title={title}
      subtitle={`${settlement.name} · zbývá ${formatCountdown(event.secondsLeft)}`}
      maxWidthClass="max-w-lg"
      onClose={onClose}
    >
      <div className="flex max-h-[70vh] flex-col gap-3 overflow-y-auto p-4">
        <p className="text-roman-stone/80 text-sm leading-relaxed">{text}</p>
        {choices.map((choice) => {
          const blocker = getCityEventChoiceBlocker(gameState, choice);
          return (
            <button
              key={choice.id}
              onClick={() => {
                resolveCityEvent(choice.id);
                onClose();
              }}
              disabled={blocker !== null}
              className="border-roman-stone-dark/50 hover:border-roman-gold/60 hover:bg-roman-gold/5 flex flex-col gap-1 border p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="text-roman-gold text-sm font-semibold">{choice.label}</span>
              {describeChoice(choice).map((line) => (
                <span key={line} className="text-roman-stone/70 text-xs">
                  {line}
                </span>
              ))}
              {blocker && <span className="text-xs text-red-400">{blocker}</span>}
            </button>
          );
        })}
        <p className="text-roman-stone/50 text-xs">
          Když nerozhodneš včas, stane se: {fallback.label}.
        </p>
      </div>
    </Modal>
  );
}
