"use client";

import { MOBILIZATION } from "@/config/military";
import { useGame } from "@/core/contexts/GameContext";
import type { Settlement } from "@/core/types/game";
import { getMobilizationFactor } from "@/features/buildings/utils/productionUtils";
import { formatWholeNumber } from "@/shared/utils/format";
import {
  getMilitaryEffects,
  getMilitiaStrength,
  getMobilizationSecondsLeft,
  getMobilizationShare,
  getMobilizationTarget,
  getMobilizedCount,
} from "../utils/armyUtils";
import { formatCountdown } from "../utils/formatUtils";
import { getMobilizationSpeed } from "../utils/legateBonusUtils";

// Průběh mobilizace nebo propouštění: pruh od dosavadního podílu ke zvolené úrovni a zbývající čas
function MobilizationProgress({
  share,
  target,
  secondsLeft,
}: {
  share: number;
  target: number;
  secondsLeft: number;
}) {
  const isMobilizing = target > share;
  const maxLevel = MOBILIZATION.levels[MOBILIZATION.levels.length - 1];
  return (
    <div className="flex flex-col gap-1 rounded border border-orange-800/50 bg-orange-950/20 px-2 py-1.5">
      <div className="flex justify-between text-xs">
        <span className={isMobilizing ? "text-orange-300" : "text-roman-stone"}>
          {isMobilizing ? "Probíhá mobilizace" : "Propouštění do práce"} {Math.round(share * 100)} %
          → {Math.round(target * 100)} %
        </span>
        <span className="text-roman-stone/70">zbývá {formatCountdown(secondsLeft)}</span>
      </div>
      <div className="bg-roman-stone-dark/40 relative h-1.5 overflow-hidden rounded">
        <div
          className={`absolute inset-y-0 left-0 transition-[width] duration-1000 ease-linear ${
            isMobilizing ? "bg-orange-500" : "bg-roman-stone/60"
          }`}
          style={{ width: `${(share / maxLevel) * 100}%` }}
        />
        <div
          className="bg-roman-gold absolute inset-y-0 w-0.5"
          style={{ left: `calc(${(target / maxLevel) * 100}% - 1px)` }}
        />
      </div>
    </div>
  );
}

// Volba mobilizace plebejců: síla do obrany sídla za cenu nižší produkce
export function MobilizationSection({
  settlement,
  isManaged,
}: {
  settlement: Settlement;
  // Mobilizaci řídí legát, volba je zamčená
  isManaged: boolean;
}) {
  const { setMobilization } = useGame();
  const share = getMobilizationShare(settlement);
  const target = getMobilizationTarget(settlement);
  const secondsLeft = getMobilizationSecondsLeft(settlement);
  const count = getMobilizedCount(settlement);
  const strength = getMilitiaStrength(getMilitaryEffects(settlement));
  const speed = getMobilizationSpeed(settlement);
  const penalty = Math.round((1 - getMobilizationFactor(settlement)) * 100);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex gap-1">
        {MOBILIZATION.levels.map((level) => {
          const isActive = level === target;
          return (
            <button
              key={level}
              onClick={() => setMobilization(settlement.id, level)}
              disabled={isManaged}
              className={`flex-1 rounded border px-1 py-1 text-xs transition-colors disabled:cursor-not-allowed ${isManaged && !isActive ? "opacity-50" : ""} ${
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
      {isManaged && (
        <p className="text-roman-gold/80 text-xs">Mobilizaci řídí legát. Vypneš to v okně Kůrie.</p>
      )}
      {secondsLeft > 0 && (
        <MobilizationProgress share={share} target={target} secondsLeft={secondsLeft} />
      )}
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
        po dobu mobilizace chybí v práci. Svolání 10 % plebejců trvá{" "}
        {formatCountdown(MOBILIZATION.mobilizeSecondsPer10Percent / speed)}, propuštění{" "}
        {formatCountdown(MOBILIZATION.demobilizeSecondsPer10Percent / speed)} (herní čas).
      </p>
    </div>
  );
}
