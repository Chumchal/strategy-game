"use client";

import { HARASSMENT } from "@/config/military";
import { useState } from "react";
import { VICUS_KINDS, VICUS_LEVELS } from "@/config/vici";
import { useGame } from "@/core/contexts/GameContext";
import type { GameState, HexCoord, MapState, Settlement, Vicus } from "@/core/types/game";
import { formatCountdown } from "@/features/military/utils/formatUtils";
import { getBonusProduction } from "@/features/resources/utils/resourceRateUtils";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import { ConfirmModal } from "@/shared/menu/ConfirmModal";
import { formatPercentChange, formatRate, formatResourceAmounts } from "@/shared/utils/format";
import { getVicusBonus } from "../utils/vicusBonusUtils";
import { getVicusProgress, getVicusUpgradeBlocker } from "../utils/vicusUtils";

interface VicusInfoProps {
  state: GameState;
  map: MapState;
  settlement: Settlement;
  vicus: Vicus;
  onSelect: (coord: HexCoord) => void;
}

/**
 * Podrobnosti vicu v panelu mapy s vylepšením a zbouráním.
 * @param {VicusInfoProps} props - Vicus a jeho mateřské sídlo.
 * @returns {JSX.Element} - Přínos, průběh stavby a dostupné akce.
 */
export function VicusInfo({ state, map, settlement, vicus, onSelect }: VicusInfoProps) {
  const { upgradeVicus, demolishVicus } = useGame();
  const [confirming, setConfirming] = useState(false);
  const { level, rich, construction } = vicus;
  const { label, resource, description } = VICUS_KINDS[vicus.terrain];
  const harassed = settlement.military.harassment?.vici.includes(vicus.id) ?? false;
  const bonus = getVicusBonus(vicus) * (harassed ? 1 - HARASSMENT.vicusPenalty : 1);
  const next = VICUS_LEVELS[level];
  const blocker = getVicusUpgradeBlocker(state, settlement, vicus);

  return (
    <>
      <div>
        <h2 className="text-roman-gold text-lg font-semibold">{label}</h2>
        <p className="text-roman-stone/60 text-xs">
          Vicus, {level > 0 ? `úroveň ${level}` : "ve výstavbě"}
          {rich && ", bohaté naleziště"}
        </p>
      </div>
      <p className="text-roman-stone/70 text-sm">{description}</p>
      <button
        onClick={() => onSelect(map.positions[settlement.id])}
        className="text-roman-stone/80 hover:text-roman-gold text-left text-sm"
      >
        Mateřské sídlo: {settlement.name}
      </button>
      {level > 0 && (
        <p className="text-roman-stone text-sm">
          {RESOURCE_LABELS[resource]} {formatPercentChange(bonus)}{" "}
          <span className="text-green-400">
            ({formatRate(getBonusProduction(settlement, resource, bonus))})
          </span>
        </p>
      )}
      {level > 0 && harassed && (
        <p className="text-xs text-amber-300/90">
          Tábor banditů v sousedství ubírá vicu {Math.round(HARASSMENT.vicusPenalty * 100)} %
          výnosu. Znič ho z mateřského sídla.
        </p>
      )}

      {construction && (
        <div className="flex flex-col gap-1">
          <span className="text-roman-stone/60 text-xs">
            Staví se úroveň {construction.targetLevel}
          </span>
          <div className="bg-roman-dark h-1.5 overflow-hidden">
            <div
              className="bg-roman-gold h-full"
              style={{ width: `${getVicusProgress(vicus) * 100}%` }}
            />
          </div>
        </div>
      )}

      {!construction && next && (
        <div className="flex flex-col gap-1 text-xs">
          <span className="text-roman-stone/60">
            {formatResourceAmounts(next.cost)}, stavba {formatCountdown(next.duration)}
          </span>
          <button
            onClick={() => upgradeVicus(settlement.id, vicus.id)}
            disabled={blocker !== null}
            className="border-roman-gold/40 text-roman-gold hover:bg-roman-gold/10 border px-3 py-1.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40"
          >
            Vylepšit na úroveň {level + 1} (
            {formatPercentChange(getVicusBonus({ level: level + 1, rich }))})
          </button>
          {blocker && <span className="text-roman-stone/50">{blocker}</span>}
        </div>
      )}

      <button
        onClick={() => setConfirming(true)}
        className="border border-red-900/60 px-3 py-1.5 text-left text-sm text-red-300 transition-colors hover:bg-red-950/60"
      >
        Zbourat
      </button>
      {confirming && (
        <ConfirmModal
          message={`Zbourat ${label} sídla ${settlement.name}? Suroviny se nevrátí.`}
          confirmLabel="Ano, zbourat"
          onConfirm={() => demolishVicus(settlement.id, vicus.id)}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  );
}
