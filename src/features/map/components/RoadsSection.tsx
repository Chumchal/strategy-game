"use client";

import { useMemo } from "react";
import { ROAD_LEVELS } from "@/config/map";
import { useGame } from "@/core/contexts/GameContext";
import type { GameState, MapState, Settlement } from "@/core/types/game";
import { formatCountdown } from "@/features/military/utils/formatUtils";
import { formatResourceAmounts } from "@/shared/utils/format";
import { getHexDistance } from "../utils/hexUtils";
import { getRoadBlocker, getRoadOffer, getRoadProgress } from "../utils/roadNetworkUtils";
import type { RoadOffer } from "../utils/roadNetworkUtils";

interface RoadRowProps {
  state: GameState;
  target: Settlement;
  offer: RoadOffer;
}

// Spojení s jedním sídlem: doba cesty, stav cesty a nabídka stavby
function RoadRow({ state, target, offer }: RoadRowProps) {
  const { buildRoad } = useGame();
  const { road, targetLevel, path, cost, duration, travelNow, travelAfter } = offer;
  const current = road && road.level > 0 ? ROAD_LEVELS[road.level - 1] : null;
  const next = targetLevel === null ? null : ROAD_LEVELS[targetLevel - 1];
  const blocker = getRoadBlocker(state, offer);
  const canOffer = path && next && !road?.construction;

  return (
    <li className="border-roman-stone-dark/40 flex flex-col gap-1 border p-2 text-xs">
      <div className="flex justify-between gap-2 text-sm">
        <span className="text-roman-stone">{target.name}</span>
        <span className="text-roman-gold" title="Doba cesty bez bonusu cest uvnitř sídel">
          {formatCountdown(travelNow)}
        </span>
      </div>
      <span className="text-roman-stone/60">
        {current ? `${current.label} (${current.latin})` : "Bez vlastní cesty"}
      </span>

      {road?.construction && (
        <div className="bg-roman-dark h-1.5 overflow-hidden" title="Cesta se staví">
          <div
            className="bg-roman-gold h-full"
            style={{ width: `${getRoadProgress(road) * 100}%` }}
          />
        </div>
      )}

      {canOffer && (
        <>
          <span className="text-roman-stone/60">
            {formatResourceAmounts(cost) || "Zdarma"}, stavba {formatCountdown(duration)}
          </span>
          <button
            onClick={() => buildRoad(offer.fromId, offer.toId)}
            disabled={blocker !== null}
            title={next.latin}
            className="border-roman-gold/40 text-roman-gold hover:bg-roman-gold/10 border px-2 py-1 text-left disabled:cursor-not-allowed disabled:opacity-40"
          >
            {road ? "Vylepšit" : "Postavit"}: {next.label.toLowerCase()} (cesta{" "}
            {formatCountdown(travelAfter)})
          </button>
        </>
      )}
      {blocker && !road?.construction && <span className="text-roman-stone/50">{blocker}</span>}
    </li>
  );
}

interface RoadsSectionProps {
  state: GameState;
  map: MapState;
  settlement: Settlement;
}

// Cesty ze sídla do všech ostatních, nejbližší první
export function RoadsSection({ state, map, settlement }: RoadsSectionProps) {
  const { age } = state;
  // Trasy se přepočítají jen při změně mapy, ne každou sekundu
  const targetIds = Object.keys(map.positions)
    .filter((id) => id !== settlement.id)
    .join(",");
  const offers = useMemo(() => {
    const distance = (id: string) =>
      getHexDistance(map.positions[settlement.id], map.positions[id]);
    return targetIds
      .split(",")
      .filter(Boolean)
      .sort((a, b) => distance(a) - distance(b))
      .map((id) => getRoadOffer(map, age, settlement.id, id));
  }, [map, age, settlement.id, targetIds]);

  if (offers.length === 0) {
    return (
      <p className="text-roman-stone/50 text-xs">
        Cestu lze postavit, až budeš mít aspoň dvě sídla.
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-2">
      {offers.map((offer) => {
        const target = state.settlements.find((s) => s.id === offer.toId);
        return target && <RoadRow key={target.id} state={state} target={target} offer={offer} />;
      })}
    </ul>
  );
}
