"use client";

import { CITY_FOCUS, CITY_FOCUSES } from "@/config/cityFocus";
import { useGame } from "@/core/contexts/GameContext";
import type { CityFocusId, GameState, Settlement } from "@/core/types/game";
import { describeProduction } from "@/features/cityEvents/utils/cityEventUtils";
import { formatCountdown } from "@/features/military/utils/formatUtils";
import { formatResourceAmounts } from "@/shared/utils/format";
import { getCityFocusBlocker } from "../utils/townHallUtils";

interface CityFocusSectionProps {
  settlement: Settlement;
  gameState: GameState;
}

// Volba zaměření města, které mění produkci surovin
export function CityFocusSection({ settlement, gameState }: CityFocusSectionProps) {
  const { setCityFocus } = useGame();
  const { focus } = settlement;

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-roman-stone text-xs tracking-wider uppercase">
        Zaměření města {settlement.name}
      </h3>
      <p className="text-roman-stone/60 text-xs">
        {!focus && "První volba je zdarma. "}
        {focus && focus.secondsLeft > 0
          ? `Změna bude možná za ${formatCountdown(focus.secondsLeft)}.`
          : `Změna stojí ${formatResourceAmounts(CITY_FOCUS.changeCost)} a další je možná až po ${CITY_FOCUS.cooldown / 60} minutách.`}
      </p>
      <div className="grid gap-2 sm:grid-cols-3">
        {(Object.keys(CITY_FOCUSES) as CityFocusId[]).map((id) => {
          const { label, description, production } = CITY_FOCUSES[id];
          const isChosen = focus?.id === id;
          const blocker = getCityFocusBlocker(gameState, settlement, id);
          return (
            <button
              key={id}
              onClick={() => setCityFocus(settlement.id, id)}
              disabled={blocker !== null}
              title={blocker ?? undefined}
              className={`flex flex-col gap-1 border p-2 text-left transition-colors disabled:cursor-not-allowed ${
                isChosen
                  ? "border-roman-gold bg-roman-gold/15"
                  : "border-roman-stone-dark/50 hover:border-roman-gold/60 disabled:opacity-50"
              }`}
            >
              <span className="text-roman-gold text-sm font-semibold">{label}</span>
              <span className="text-roman-stone/60 text-xs">{description}</span>
              <span className="text-roman-stone/80 text-xs">{describeProduction(production)}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
