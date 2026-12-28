"use client";

import { VICUS, VICUS_KINDS, VICUS_LEVELS, VICUS_LIMITS, VICUS_MIN_AGE } from "@/config/vici";
import { useGame } from "@/core/contexts/GameContext";
import type { GameState, HexCoord, MapState } from "@/core/types/game";
import { formatCountdown } from "@/features/military/utils/formatUtils";
import { getBonusProduction } from "@/features/resources/utils/resourceRateUtils";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import { formatPercentChange, formatRate, formatResourceAmounts } from "@/shared/utils/format";
import { getVicusBonus } from "../utils/vicusBonusUtils";
import { getVicusBlocker, getVicusSite, isInVicusReach } from "../utils/vicusUtils";

interface VicusOffersProps {
  state: GameState;
  map: MapState;
  coord: HexCoord;
}

/**
 * Nabídka založení vicu na vybraném poli pro každé sídlo, které na něj dosáhne.
 * @param {VicusOffersProps} props - Stav hry a vybrané pole.
 * @returns {JSX.Element} - Druh vicu, cena a tlačítka s přínosem pro jednotlivá sídla.
 */
export function VicusOffers({ state, map, coord }: VicusOffersProps) {
  const { foundVicus } = useGame();
  const { terrain, rich } = getVicusSite(map.seed, coord);
  const { label, resource, description } = VICUS_KINDS[terrain];
  const [{ cost, duration }] = VICUS_LEVELS;
  const bonus = getVicusBonus({ level: 1, rich });
  const candidates = state.settlements.filter(
    (s) => VICUS_LIMITS[s.age].count > 0 && isInVicusReach(map, s.id, coord)
  );

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-roman-stone text-sm font-semibold">Vicus: {label}</h3>
      <p className="text-roman-stone/60 text-xs">
        {description} Zvyšuje produkci suroviny {RESOURCE_LABELS[resource].toLowerCase()}.
      </p>
      {rich && (
        <p className="text-xs text-amber-400">
          Bohaté naleziště: bonus vyšší o {Math.round(VICUS.richBonus * 100)} procentních bodů.
        </p>
      )}
      {candidates.length === 0 ? (
        <p className="text-roman-stone/50 text-xs">
          Vicus tu založí sídlo od věku {VICUS_MIN_AGE} vzdálené nejvýš {VICUS.maxDistance} pole.
        </p>
      ) : (
        <p className="text-roman-stone/60 text-xs">
          {formatResourceAmounts(cost)}, stavba {formatCountdown(duration)}
        </p>
      )}
      {candidates.map((settlement) => {
        const blocker = getVicusBlocker(state, settlement, coord);
        const gain = getBonusProduction(settlement, resource, bonus);
        return (
          <div key={settlement.id} className="flex flex-col gap-1">
            <button
              onClick={() => foundVicus(settlement.id, coord)}
              disabled={blocker !== null}
              className="border-roman-gold/40 text-roman-gold hover:bg-roman-gold/10 border px-3 py-1.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40"
            >
              Založit vicus sídla {settlement.name}: {formatPercentChange(bonus)} (
              {formatRate(gain)})
            </button>
            {blocker && <span className="text-roman-stone/50 text-xs">{blocker}</span>}
          </div>
        );
      })}
    </section>
  );
}
