"use client";

import { MOBILIZATION } from "@/config/military";
import { useGame } from "@/core/contexts/GameContext";
import type { Settlement } from "@/core/types/game";
import { getMobilizationFactor } from "@/features/buildings/utils/productionUtils";
import { formatWholeNumber } from "@/shared/utils/format";
import {
  getMilitaryEffects,
  getMilitiaStrength,
  getMobilizationShare,
  getMobilizedCount,
} from "../utils/armyUtils";

// Volba mobilizace plebejců: síla do obrany sídla za cenu nižší produkce
export function MobilizationSection({ settlement }: { settlement: Settlement }) {
  const { setMobilization } = useGame();
  const share = getMobilizationShare(settlement);
  const count = getMobilizedCount(settlement);
  const strength = getMilitiaStrength(getMilitaryEffects(settlement));
  const penalty = Math.round((1 - getMobilizationFactor(settlement)) * 100);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex gap-1">
        {MOBILIZATION.levels.map((level) => {
          const isActive = level === share;
          return (
            <button
              key={level}
              onClick={() => setMobilization(settlement.id, level)}
              className={`flex-1 rounded border px-1 py-1 text-xs transition-colors ${
                isActive
                  ? level > 0
                    ? "border-red-700 bg-red-950/50 text-red-300"
                    : "border-roman-gold/60 bg-roman-gold/10 text-roman-gold"
                  : "border-roman-stone-dark/50 text-roman-stone/60 hover:border-roman-stone/50 hover:text-roman-stone"
              }`}
            >
              {Math.round(level * 100)} %
            </button>
          );
        })}
      </div>
      <div className="flex justify-between text-xs">
        <span className="text-roman-stone/70">Mobilizovaní plebejci</span>
        <span className="text-roman-stone">
          {count}
          <span className="text-roman-stone/50">
            {" "}
            / {formatWholeNumber(settlement.population.plebejci)}
          </span>
        </span>
      </div>
      <div className="flex justify-between text-xs">
        <span className="text-roman-stone/70">Síla v obraně</span>
        <span className={count > 0 ? "text-green-400" : "text-roman-stone/50"}>
          +{formatWholeNumber(count * strength)}
        </span>
      </div>
      <div className="flex justify-between text-xs">
        <span className="text-roman-stone/70">Produkce všech surovin</span>
        <span className={penalty > 0 ? "text-red-400" : "text-roman-stone/50"}>−{penalty} %</span>
      </div>
      <p className="text-roman-stone/50 text-[11px]">
        Mobilizovaní plebejci brání jen své sídlo, každý silou {strength.toFixed(1)}
        {` (${Math.round(MOBILIZATION.strengthRatio * 100)} % síly strážce).`} Žold nedostávají, ale
        po dobu mobilizace chybí v práci.
      </p>
    </div>
  );
}
