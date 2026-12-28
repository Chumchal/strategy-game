"use client";

import { VICUS_KINDS, VICUS_LIMITS, VICUS_MIN_AGE } from "@/config/vici";
import type { HexCoord, Settlement } from "@/core/types/game";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import { formatPercentChange } from "@/shared/utils/format";
import { getVicusBonus, getVicusResource } from "../utils/vicusBonusUtils";

interface ViciSectionProps {
  settlement: Settlement;
  onSelect: (coord: HexCoord) => void;
}

// Vici vybraného sídla v panelu mapy; kliknutí vybere jejich pole
export function ViciSection({ settlement, onSelect }: ViciSectionProps) {
  const { count } = VICUS_LIMITS[settlement.age];
  const vici = settlement.vici ?? [];

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-roman-stone text-sm font-semibold">
        Vici {count > 0 && `${vici.length}/${count}`}
      </h3>
      {vici.map((vicus) => (
        <button
          key={vicus.id}
          onClick={() => onSelect(vicus.position)}
          className="border-roman-stone-dark/40 text-roman-stone hover:border-roman-gold/60 flex justify-between gap-2 border p-2 text-left text-xs transition-colors"
        >
          <span>
            {VICUS_KINDS[vicus.terrain].label}
            {vicus.level > 0 && `, úroveň ${vicus.level}`}
          </span>
          <span className="text-roman-gold">
            {vicus.level > 0
              ? `${RESOURCE_LABELS[getVicusResource(vicus)]} ${formatPercentChange(getVicusBonus(vicus))}`
              : "Staví se"}
          </span>
        </button>
      ))}
      {vici.length < count && (
        <p className="text-roman-stone/60 text-xs">
          Nový vicus založíš výběrem některého ze zelených polí kolem sídla.
        </p>
      )}
      {count === 0 && (
        <p className="text-roman-stone/50 text-xs">
          Malé osady zvyšující produkci lze zakládat od věku {VICUS_MIN_AGE}.
        </p>
      )}
    </section>
  );
}
