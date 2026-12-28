"use client";

import { EXPLORATION } from "@/config/exploration";
import { useGame } from "@/core/contexts/GameContext";
import type { GameState, HexCoord, MapState } from "@/core/types/game";
import { isSameHex } from "@/features/map/utils/hexUtils";
import { formatCountdown } from "@/features/military/utils/formatUtils";
import { formatResourceAmounts } from "@/shared/utils/format";
import {
  EMPTY_EXPLORATION,
  getExplorationBlocker,
  getExplorationDuration,
  getExplorationProgress,
  getFind,
  isExplored,
} from "../utils/explorationUtils";

interface ExploreSectionProps {
  state: GameState;
  map: MapState;
  coord: HexCoord;
}

/**
 * Průzkum vybraného pole v panelu mapy.
 * @param {ExploreSectionProps} props - Stav hry a vybrané pole.
 * @returns {JSX.Element} - Nález prozkoumaného pole, průběh cesty zvědů, nebo jejich vyslání.
 */
export function ExploreSection({ state, map, coord }: ExploreSectionProps) {
  const { startExploration } = useGame();
  const exploration = state.exploration ?? EMPTY_EXPLORATION;
  const isTarget = exploration.party && isSameHex(exploration.party.position, coord);

  let content;
  if (isExplored(exploration, coord)) {
    const { label, reward } = getFind(map.seed, coord);
    const gain = formatResourceAmounts(reward);
    content = (
      <p className="text-roman-stone/70 text-sm">
        Prozkoumáno: {label}
        {gain && <span className="text-roman-gold"> ({gain})</span>}
      </p>
    );
  } else if (isTarget) {
    content = (
      <>
        <p className="text-roman-stone/60 text-xs">Zvědové právě procházejí tento kraj.</p>
        <div className="bg-roman-dark h-1.5 overflow-hidden">
          <div
            className="bg-roman-gold h-full"
            style={{ width: `${getExplorationProgress(exploration) * 100}%` }}
          />
        </div>
      </>
    );
  } else {
    const blocker = getExplorationBlocker(state, coord);
    content = (
      <>
        <p className="text-roman-stone/60 text-xs">
          Zvědové mohou najít suroviny, stříbro i vliv. Dál od středu říše bývají nálezy bohatší.
        </p>
        <p className="text-roman-stone/60 text-xs">
          {formatResourceAmounts(EXPLORATION.cost)}, průzkum{" "}
          {formatCountdown(getExplorationDuration(map, coord))}
        </p>
        <button
          onClick={() => startExploration(coord)}
          disabled={blocker !== null}
          className="border-roman-gold/40 text-roman-gold hover:bg-roman-gold/10 border px-3 py-1.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40"
        >
          Vyslat zvědy
        </button>
        {blocker && <span className="text-roman-stone/50 text-xs">{blocker}</span>}
      </>
    );
  }

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-roman-stone text-sm font-semibold">Průzkum</h3>
      {content}
    </section>
  );
}
