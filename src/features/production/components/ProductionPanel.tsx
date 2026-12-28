"use client";

import { CITY_FOCUSES } from "@/config/cityFocus";
import { VICUS_KINDS, VICUS_LIMITS } from "@/config/vici";
import { RESOURCE_KEYS } from "@/core/types/game";
import type { Settlement, Vicus } from "@/core/types/game";
import { describeProduction } from "@/features/cityEvents/utils/cityEventUtils";
import { getEffectiveMultipliers } from "@/features/buildings/utils/buildingUtils";
import { formatCountdown } from "@/features/military/utils/formatUtils";
import { getBonusProduction } from "@/features/resources/utils/resourceRateUtils";
import { hasTownHall } from "@/features/townHall/utils/cityBonusUtils";
import { getVicusBonus, getVicusResource } from "@/features/vici/utils/vicusBonusUtils";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import { formatPercentChange, formatRate } from "@/shared/utils/format";

// Přínos jednoho vicu; stavba nové úrovně dosavadní přínos nemění
function VicusRow({ settlement, vicus }: { settlement: Settlement; vicus: Vicus }) {
  const { terrain, level, rich, construction } = vicus;
  const resource = getVicusResource(vicus);
  const bonus = getVicusBonus(vicus);
  const notes = [
    level > 0 && `úroveň ${level}`,
    rich && "bohaté naleziště",
    construction && (level > 0 ? "vylepšuje se" : "staví se"),
  ].filter(Boolean);
  return (
    <div className="flex justify-between gap-2">
      <div className="min-w-0">
        <p className="text-roman-stone/70 text-sm">{VICUS_KINDS[terrain].label}</p>
        <p className="text-roman-stone/50 text-xs">{notes.join(", ")}</p>
      </div>
      {level > 0 && (
        <div className="shrink-0 text-right">
          <p className="text-roman-gold text-sm font-semibold">
            {RESOURCE_LABELS[resource]} {formatPercentChange(bonus)}
          </p>
          <p className="text-xs text-green-400">
            {formatRate(getBonusProduction(settlement, resource, bonus))}
          </p>
        </div>
      )}
    </div>
  );
}

// Výsledné násobiče produkce sídla a přínos jednotlivých vici, který je v nich započtený
export function ProductionPanel({ settlement }: { settlement: Settlement }) {
  const multipliers = getEffectiveMultipliers(settlement);
  const { count } = VICUS_LIMITS[settlement.age];
  const vici = settlement.vici ?? [];
  const focus = hasTownHall(settlement) && settlement.focus && CITY_FOCUSES[settlement.focus.id];
  const effects = (settlement.effects ?? []).filter((effect) => effect.production);

  return (
    <div className="bg-roman-dark-lighter border-roman-stone-dark/40 flex flex-col gap-3 border p-4">
      <h3 className="text-roman-stone text-xs tracking-wider uppercase">
        Produkční multiplikátory
      </h3>
      <div className="flex flex-col gap-2">
        {RESOURCE_KEYS.map((key) => (
          <div key={key} className="flex justify-between">
            <span className="text-roman-stone/70 text-sm">{RESOURCE_LABELS[key]}</span>
            <span className="text-roman-gold font-semibold">×{multipliers[key].toFixed(1)}</span>
          </div>
        ))}
      </div>
      {(focus || effects.length > 0) && (
        <div className="text-roman-stone/70 flex flex-col gap-1 text-xs">
          {focus && (
            <p>
              <span className="text-roman-gold">{focus.label}:</span>{" "}
              {describeProduction(focus.production)}
            </p>
          )}
          {effects.map(({ label, production = {}, secondsLeft }) => (
            <p key={label}>
              <span className="text-roman-gold">{label}</span> ({formatCountdown(secondsLeft)}):{" "}
              {describeProduction(production)}
            </p>
          ))}
        </div>
      )}
      {count > 0 && (
        <>
          <h3 className="text-roman-stone text-xs tracking-wider uppercase">
            Vici {vici.length}/{count}
          </h3>
          {vici.length > 0 ? (
            <div className="flex flex-col gap-2">
              {vici.map((vicus) => (
                <VicusRow key={vicus.id} settlement={settlement} vicus={vicus} />
              ))}
              <p className="text-roman-stone/50 text-xs">
                Přínos je už započtený v multiplikátorech.
              </p>
            </div>
          ) : (
            <p className="text-roman-stone/50 text-xs">Vicus založíš na mapě poblíž sídla.</p>
          )}
        </>
      )}
    </div>
  );
}
