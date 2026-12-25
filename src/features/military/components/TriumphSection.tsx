"use client";

import { TRIUMPH } from "@/config/military";
import { useGame } from "@/core/contexts/GameContext";
import type { GameState, Settlement } from "@/core/types/game";
import { getBuildingName } from "@/features/buildings/utils/configUtils";
import { formatResourceAmounts, formatWholeNumber } from "@/shared/utils/format";
import { getTriumphBlocker, hasTriumphalArch } from "../utils/triumphUtils";
import { formatCountdown } from "../utils/formatUtils";

interface Props {
  settlement: Settlement;
  gameState: GameState;
}

// Body slávy hráče a oslava triumfu ve vybraném sídle
export function TriumphSection({ settlement, gameState }: Props) {
  const { celebrateTriumph } = useGame();
  const gloria = gameState.militaryStats?.gloria ?? 0;
  const { triumphSeconds, triumphCooldown } = settlement.military;
  const blocker = getTriumphBlocker(gameState, settlement);

  return (
    <div className="flex flex-col gap-1.5 text-xs">
      <div className="flex items-baseline justify-between">
        <span className="text-roman-stone/70">Sláva (gloria)</span>
        <span className="text-roman-gold text-sm font-semibold">
          {formatWholeNumber(gloria)} / {TRIUMPH.gloriaCost}
        </span>
      </div>
      <p className="text-roman-stone/50 text-[11px]">
        Slávu přinášejí vítězné bitvy a úspěšné výpravy, nejvíc barbarské nájezdy a tažení.
      </p>

      {triumphSeconds > 0 && (
        <p className="text-roman-gold rounded border border-amber-600/40 bg-amber-900/20 p-1.5">
          Oslavy triumfu: +{TRIUMPH.satisfactionBonus} spokojenosti ještě{" "}
          {formatCountdown(triumphSeconds)}
        </p>
      )}

      {hasTriumphalArch(settlement) ? (
        <>
          <p className="text-roman-stone/60">
            Triumf stojí {TRIUMPH.gloriaCost} slávy a {formatResourceAmounts(TRIUMPH.cost)}, přinese{" "}
            {formatResourceAmounts(TRIUMPH.reward)} a na {formatCountdown(TRIUMPH.duration)} +
            {TRIUMPH.satisfactionBonus} spokojenosti všem třídám.
          </p>
          <button
            onClick={() => celebrateTriumph(settlement.id)}
            disabled={blocker !== null}
            title={blocker ?? undefined}
            className="bg-roman-gold/15 border-roman-gold/50 text-roman-gold hover:bg-roman-gold/25 border px-2 py-1 text-xs disabled:cursor-not-allowed disabled:opacity-40"
          >
            Slavit triumf
          </button>
          {blocker && (
            <p className="text-roman-stone/45 text-[11px]">
              {blocker}
              {triumphCooldown > 0 && ` (${formatCountdown(triumphCooldown)})`}
            </p>
          )}
        </>
      ) : (
        <p className="text-roman-stone/45 text-[11px]">
          Triumf lze slavit v sídle s budovou {getBuildingName(TRIUMPH.buildingKey)} (věk Říše).
        </p>
      )}
    </div>
  );
}
