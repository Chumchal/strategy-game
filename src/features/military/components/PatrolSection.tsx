"use client";

import { PATROL } from "@/config/military";
import { useGame } from "@/core/contexts/GameContext";
import type { Settlement } from "@/core/types/game";
import { countArmy, getPatrolArmy } from "../utils/armyUtils";
import { getRoadSafety, getTradeBonus } from "../utils/threatUtils";

const STEP = 10;

// Posuvník podílu jednotek na hlídkách a jeho vliv na cesty a obchod
export function PatrolSection({
  settlement,
  isManaged,
}: {
  settlement: Settlement;
  // Hlídky řídí legát, posuvník je zamčený
  isManaged: boolean;
}) {
  const { setPatrolShare } = useGame();
  const percent = Math.round(settlement.military.patrolShare * 100);
  const patrolCount = countArmy(getPatrolArmy(settlement));
  const roadSafety = Math.round(getRoadSafety(settlement) * 100);
  const tradeBonus = Math.round(getTradeBonus(settlement) * 100);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <span className="text-roman-stone/70 text-xs">Jednotky na hlídkách</span>
        <span className="text-roman-gold text-sm font-semibold">
          {percent} %{" "}
          <span className="text-roman-stone/50 text-xs font-normal">({patrolCount} vojáků)</span>
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={STEP}
        value={percent}
        disabled={isManaged}
        onChange={(e) => setPatrolShare(settlement.id, Number(e.target.value) / 100)}
        className="bg-roman-stone-dark accent-roman-gold h-2 w-full cursor-pointer appearance-none rounded disabled:cursor-not-allowed disabled:opacity-50"
        aria-label="Podíl jednotek na hlídkách"
      />
      {isManaged && (
        <p className="text-roman-gold/80 text-xs">Hlídky řídí legát. Vypneš to v okně Kůrie.</p>
      )}
      <p className="text-roman-stone/50 text-[11px]">
        Hlídky brání sídlo jen z {Math.round(PATROL.defenseShare * 100)} % síly, ale chrání cesty.
        Jezdci hlídkují {PATROL.cavalryMultiplier}× účinněji.
      </p>
      <div className="flex justify-between text-xs">
        <span className="text-roman-stone/70">Bezpečnost cest</span>
        <span className={roadSafety >= 100 ? "text-green-400" : "text-roman-stone"}>
          {roadSafety} %
        </span>
      </div>
      <div className="flex justify-between text-xs">
        <span className="text-roman-stone/70">Lepší kurz obchodu</span>
        <span className={tradeBonus > 0 ? "text-green-400" : "text-roman-stone/50"}>
          +{tradeBonus} %
        </span>
      </div>
    </div>
  );
}
