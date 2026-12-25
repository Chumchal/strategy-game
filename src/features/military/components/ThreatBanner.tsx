"use client";

import { Swords } from "lucide-react";
import { THREATS } from "@/config/military";
import { useGame } from "@/core/contexts/GameContext";
import type { Settlement } from "@/core/types/game";
import { formatWholeNumber } from "@/shared/utils/format";
import { getDefenseStrength } from "../utils/armyUtils";
import { formatCountdown } from "../utils/formatUtils";

// Pruh s odpočtem ohlášeného útoku na vybrané sídlo
export function ThreatBanner({ settlement }: { settlement: Settlement }) {
  const { gameState } = useGame();
  const { threat } = settlement.military;
  if (!threat || !gameState) return null;

  const { label, arrivalLabel } = THREATS[threat.kind];
  const defense = getDefenseStrength(settlement, gameState.settlements, threat.kind);
  const isStronger = defense >= threat.strength;
  const elapsed = 1 - threat.secondsLeft / threat.warningSeconds;

  return (
    <div className="relative shrink-0 overflow-hidden border-b border-red-900/60 bg-red-950/40 px-6 py-1.5">
      <div
        className="absolute inset-y-0 left-0 bg-red-800/25"
        style={{ width: `${Math.min(100, Math.max(0, elapsed * 100))}%` }}
      />
      <div className="relative flex items-center gap-3 text-sm">
        <Swords size={16} className="text-red-400" />
        <span className="font-semibold text-red-300">
          {label} {arrivalLabel} {formatCountdown(threat.secondsLeft)}
        </span>
        <span className="text-roman-stone/70 text-xs">
          Síla ~{threat.strength} · obrana{" "}
          <span className={isStronger ? "text-green-400" : "text-red-400"}>
            {formatWholeNumber(defense)}
          </span>
        </span>
      </div>
    </div>
  );
}
