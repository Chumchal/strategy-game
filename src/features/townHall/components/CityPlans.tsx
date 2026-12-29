"use client";

import { useState } from "react";
import { ARCHITECT } from "@/config/architect";
import { useGame } from "@/core/contexts/GameContext";
import type { GameState, Settlement } from "@/core/types/game";
import { SECONDARY_BUTTON } from "@/shared/ui/buttonClasses";

interface CityPlansProps {
  // Sídlo, jehož rozložení lze uložit
  settlement: Settlement;
  gameState: GameState;
}

// Uložená rozložení měst, podle kterých může architekt stavět
export function CityPlans({ settlement, gameState }: CityPlansProps) {
  const { saveCityPlan, deleteCityPlan } = useGame();
  const [name, setName] = useState("");
  const plans = gameState.cityPlans ?? [];
  const placedCount = settlement.buildings.filter((b) => b.gridPosition !== undefined).length;

  return (
    <div className="flex flex-col gap-1.5 text-xs">
      <span className="text-roman-stone/60">
        Plány měst {plans.length}/{ARCHITECT.maxPlans}
      </span>
      {plans.map((plan) => (
        <div key={plan.id} className="flex items-center justify-between gap-2">
          <span className="text-roman-stone/80">
            {plan.name}
            <span className="text-roman-stone/50 ml-1.5">budov: {plan.buildings.length}</span>
          </span>
          <button
            onClick={() => deleteCityPlan(plan.id)}
            aria-label={`Smazat plán ${plan.name}`}
            className={SECONDARY_BUTTON}
          >
            Smazat
          </button>
        </div>
      ))}
      {plans.length < ARCHITECT.maxPlans && placedCount === 0 && (
        <span className="text-roman-stone/50">
          Sídlo {settlement.name} nemá v mřížce žádné budovy, jeho rozložení uložit nejde.
        </span>
      )}
      {plans.length < ARCHITECT.maxPlans && placedCount > 0 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveCityPlan(settlement.id, name);
            setName("");
          }}
          className="flex gap-2"
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={ARCHITECT.maxPlanNameLength}
            placeholder="Název plánu"
            aria-label="Název plánu"
            className="border-roman-stone-dark/50 bg-roman-dark text-roman-stone min-w-0 flex-1 border px-2 py-1"
          />
          <button type="submit" disabled={!name.trim()} className={SECONDARY_BUTTON}>
            Uložit rozložení sídla {settlement.name}
          </button>
        </form>
      )}
    </div>
  );
}
