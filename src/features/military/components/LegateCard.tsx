"use client";

import { useState } from "react";
import { LEGATE, LEGATE_RANKS, LEGATE_SPECIALTIES } from "@/config/legate";
import { useGame } from "@/core/contexts/GameContext";
import type { GameState, LegateActivity } from "@/core/types/game";
import { SettlementLink } from "@/features/settlements/components/SettlementLink";
import { SettlementSelect } from "@/features/settlements/components/SettlementSelect";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/shared/ui/buttonClasses";
import { OptionToggle } from "@/shared/ui/OptionToggle";
import { formatResourceAmounts } from "@/shared/utils/format";
import { formatCountdown } from "../utils/formatUtils";
import { getLegateRank } from "../utils/legateBonusUtils";
import {
  describeLegate,
  getLegateAssignBlocker,
  getLegateTravelTime,
  isActivityUnlocked,
  isLegateIdle,
} from "../utils/legateUtils";
import type { LegateLocation } from "../utils/legateUtils";

const ACTIVITIES: Record<LegateActivity, { label: string; note: string }> = {
  patrol: {
    label: "Hlídky",
    note: "V klidu posílá vojáky na hlídky kvůli bezpečnosti, před útokem je stáhne do obrany.",
  },
  mobilize: {
    label: "Mobilizace",
    note: "Před útokem povolá tolik plebejců, kolik obrana potřebuje, a potom je propustí.",
  },
  raid: {
    label: "Tažení na tábory banditů",
    note: "Sám vyráží s oddílem na odhalené tábory, když má jasnou převahu. Sídlo zatím brání zbytek vojska.",
  },
};

interface LegateCardProps {
  location: LegateLocation;
  gameState: GameState;
  onOpenSettlement: (settlementId: string) => void;
}

// Najatý legát: hodnost, co právě dělá, co má řídit a kam ho poslat dál
export function LegateCard({ location, gameState, onOpenSettlement }: LegateCardProps) {
  const { dismissLegate, assignLegate, setLegateOrders } = useGame();
  const [chosenId, setChosenId] = useState<string | null>(null);
  const { legate, settlement } = location;
  const { settlements } = gameState;
  const rank = getLegateRank(legate);
  const nextRank = LEGATE_RANKS.find(({ from }) => from > legate.victories);
  const { label, description } = LEGATE_SPECIALTIES[legate.specialty];
  const targets = settlements.filter((s) => s.id !== settlement.id);
  const target = targets.find((s) => s.id === chosenId) ?? targets[0];
  const assignBlocker = getLegateAssignBlocker(gameState);

  return (
    <div className="border-roman-stone-dark/50 flex flex-col gap-3 border p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <span className="text-roman-stone text-base font-semibold">{legate.name}</span>
          <span className="text-roman-gold text-xs font-semibold">
            {rank.label} · {label.toLowerCase()}
          </span>
        </div>
        <button onClick={() => dismissLegate()} className={SECONDARY_BUTTON}>
          Propustit legáta
        </button>
      </div>
      <div className="flex flex-col gap-0.5 text-xs">
        <span>
          <SettlementLink settlement={settlement} onOpen={onOpenSettlement} />
        </span>
        <span className={isLegateIdle(location) ? "text-amber-400/90" : "text-roman-stone/80"}>
          {describeLegate(gameState)}
        </span>
      </div>
      <div className="text-roman-stone/70 flex flex-col gap-0.5 text-xs">
        <span>
          Obrana sídla nebo vedený oddíl{" "}
          <span className="text-roman-stone">+{Math.round(rank.bonus * 100)} %</span>. {description}
        </span>
        <span>
          Body za vítězství: {legate.victories}
          {nextRank && `, další hodnost ${nextRank.label} od ${nextRank.from}`} · plat{" "}
          {formatResourceAmounts(LEGATE.salary)}/min
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-roman-stone text-xs tracking-wider uppercase">Co řídí sám</h3>
        {(Object.keys(ACTIVITIES) as LegateActivity[]).map((activity) => {
          const isUnlocked = isActivityUnlocked(settlements, activity);
          return (
            <div key={activity} className="flex flex-col gap-0.5">
              <OptionToggle
                label={
                  isUnlocked
                    ? ACTIVITIES[activity].label
                    : `${ACTIVITIES[activity].label} (od Kůrie úrovně ${LEGATE.activityLevels[activity]})`
                }
                checked={legate.orders[activity] && isUnlocked}
                disabled={!isUnlocked}
                onChange={(isOn) => setLegateOrders({ [activity]: isOn })}
              />
              <span className="text-roman-stone/60 pl-5 text-xs">{ACTIVITIES[activity].note}</span>
            </div>
          );
        })}
      </div>

      {target && (
        <div className="text-roman-stone/80 flex flex-wrap items-center gap-2 text-xs">
          <span className="shrink-0">Poslat do</span>
          <SettlementSelect
            label="Nové sídlo legáta"
            settlements={targets}
            value={target.id}
            onChange={setChosenId}
          />
          <button
            onClick={() => assignLegate(target.id)}
            disabled={assignBlocker !== null}
            title={assignBlocker ?? undefined}
            className={`${PRIMARY_BUTTON} shrink-0`}
          >
            Vyslat (cesta {formatCountdown(getLegateTravelTime(gameState, target.id))})
          </button>
          {assignBlocker && <span className="text-roman-stone/60">{assignBlocker}</span>}
        </div>
      )}
    </div>
  );
}
