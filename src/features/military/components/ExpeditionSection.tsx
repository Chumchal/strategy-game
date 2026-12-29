"use client";

import { useState } from "react";
import { EXPEDITIONS, UNITS } from "@/config/military";
import { useGame } from "@/core/contexts/GameContext";
import { UNIT_KEYS } from "@/core/types/game";
import type { Army, ExpeditionId, Settlement } from "@/core/types/game";
import { formatResourceAmounts } from "@/shared/utils/format";
import { countArmy, EMPTY_ARMY } from "../utils/armyUtils";
import {
  clampDetachment,
  getAvailableForExpedition,
  getExpeditionBlocker,
  getExpeditionDuration,
  getKnownExpeditions,
  getUnitsStrength,
  hasUnits,
} from "../utils/expeditionUtils";
import { formatCountdown } from "../utils/formatUtils";
import { getHomeLegate } from "../utils/legateBonusUtils";
import { getRoadReduction } from "../utils/roadUtils";
import { LegateLeadToggle } from "./LegateLeadToggle";
import { RoadNote } from "./RoadNote";

// Odměna výpravy jako text včetně losované části a zajatců
function describeReward(id: ExpeditionId): string {
  const config = EXPEDITIONS[id];
  const parts = [formatResourceAmounts(config.reward)];
  if (config.randomReward?.length) parts.push("náhodná surovina");
  if (config.population?.otroci) parts.push(`${config.population.otroci} zajatců`);
  return parts.filter(Boolean).join(", ");
}

// Probíhající výprava s odpočtem návratu
function ActiveExpedition({ settlement }: { settlement: Settlement }) {
  const expedition = settlement.military.expedition;
  if (!expedition) return null;
  const elapsed = 1 - expedition.secondsLeft / expedition.duration;
  const units = UNIT_KEYS.filter((unit) => expedition.units[unit] > 0)
    .map((unit) => `${expedition.units[unit]} × ${UNITS[unit].label}`)
    .join(", ");

  return (
    <div className="border-roman-gold/30 bg-roman-gold/5 flex flex-col gap-1 rounded border p-2">
      <div className="flex justify-between text-sm">
        <span className="text-roman-gold">{EXPEDITIONS[expedition.id].label}</span>
        <span className="text-roman-stone/70 text-xs">
          návrat za {formatCountdown(expedition.secondsLeft)}
        </span>
      </div>
      <span className="text-roman-stone/60 text-[11px]">{units}</span>
      <div className="bg-roman-stone-dark/30 h-1 overflow-hidden rounded">
        <div
          className="bg-roman-gold/60 h-full"
          style={{ width: `${Math.min(100, Math.max(0, elapsed * 100))}%` }}
        />
      </div>
    </div>
  );
}

interface PlannerProps {
  settlement: Settlement;
  id: ExpeditionId;
  onDone: () => void;
}

// Výběr oddílu: počty jednotek, jeho síla proti obtížnosti a vyslání
function ExpeditionPlanner({ settlement, id, onDone }: PlannerProps) {
  const { startExpedition } = useGame();
  const available = getAvailableForExpedition(settlement);
  const [requested, setRequested] = useState<Partial<Army>>({});
  const units = clampDetachment(requested, available);
  const [led, setLed] = useState(false);
  const legate = led ? getHomeLegate(settlement) : null;
  const strength = getUnitsStrength(settlement, units, legate);
  const difficulty = EXPEDITIONS[id].difficulty;
  const offered = UNIT_KEYS.filter((unit) => available[unit] > 0);

  function send() {
    startExpedition(settlement.id, id, units, legate !== null);
    onDone();
  }

  return (
    <div className="border-roman-stone-dark/40 mt-1.5 flex flex-col gap-2 border-t pt-2">
      {offered.map((unit) => (
        <label key={unit} className="flex items-center gap-2 text-xs">
          <span className="text-roman-stone/70 w-28 shrink-0">{UNITS[unit].label}</span>
          <input
            type="range"
            min={0}
            max={available[unit]}
            value={units[unit]}
            onChange={(e) => setRequested({ ...units, [unit]: Number(e.target.value) })}
            className="bg-roman-stone-dark accent-roman-gold h-1.5 flex-1 cursor-pointer appearance-none rounded"
          />
          <span className="text-roman-gold w-12 text-right">
            {units[unit]}/{available[unit]}
          </span>
        </label>
      ))}
      <div className="flex items-center justify-between text-xs">
        <span className="text-roman-stone/70">
          Síla oddílu{" "}
          <span className={strength >= difficulty * 1.2 ? "text-green-400" : "text-amber-400"}>
            {Math.floor(strength)}
          </span>{" "}
          / potřeba ~{difficulty}
        </span>
        <span className="text-roman-stone/50">
          {formatCountdown(getExpeditionDuration(settlement, id, units))}
          <RoadNote reduction={getRoadReduction(settlement)} />
        </span>
      </div>
      {strength < difficulty * 1.2 && hasUnits(units) && (
        <p className="text-[11px] text-amber-400/80">
          Obtížnost kolísá o ±20 %, se slabším oddílem hrozí neúspěch a větší ztráty.
        </p>
      )}
      <LegateLeadToggle settlement={settlement} checked={led} onChange={setLed} />
      <div className="flex gap-2">
        <button
          onClick={send}
          disabled={!hasUnits(units)}
          className="bg-roman-gold/15 border-roman-gold/50 text-roman-gold hover:bg-roman-gold/25 flex-1 border px-2 py-1 text-xs disabled:cursor-not-allowed disabled:opacity-40"
        >
          Vyslat oddíl ({countArmy(units)})
        </button>
        <button
          onClick={onDone}
          className="border-roman-stone-dark/50 text-roman-stone/60 hover:text-roman-stone border px-2 py-1 text-xs"
        >
          Zrušit
        </button>
      </div>
    </div>
  );
}

// Seznam výprav sídla a probíhající výprava
export function ExpeditionSection({ settlement }: { settlement: Settlement }) {
  const [planning, setPlanning] = useState<ExpeditionId | null>(null);
  const known = getKnownExpeditions(settlement);
  const available = getAvailableForExpedition(settlement);

  if (known.length === 0) {
    return (
      <p className="text-roman-stone/50 text-xs">
        Výpravy do vzdálenějších krajů budou k dispozici od věku {EXPEDITIONS.hunt.minAge}.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <ActiveExpedition settlement={settlement} />
      {known.map((id) => {
        const config = EXPEDITIONS[id];
        const blocker = getExpeditionBlocker(settlement, id);
        const cooldown = settlement.military.expeditionCooldowns[id] ?? 0;
        const isPlanning = planning === id && !blocker;
        return (
          <div key={id} className="border-roman-stone-dark/30 rounded border p-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-roman-stone text-sm">{config.label}</p>
                <p className="text-roman-stone/50 text-[11px]">{config.description}</p>
                <p className="text-roman-stone/60 mt-0.5 text-[11px]">
                  Síla ~{config.difficulty} ·{" "}
                  {formatCountdown(getExpeditionDuration(settlement, id, EMPTY_ARMY))} · Odměna:{" "}
                  {describeReward(id)}
                </p>
              </div>
              {!isPlanning && (
                <button
                  onClick={() => setPlanning(id)}
                  disabled={blocker !== null || !hasUnits(available)}
                  title={
                    blocker ?? (hasUnits(available) ? undefined : "Doma nejsou žádné jednotky")
                  }
                  className="border-roman-gold/40 text-roman-gold/80 hover:bg-roman-gold/10 shrink-0 border px-2 py-0.5 text-xs disabled:cursor-not-allowed disabled:opacity-35"
                >
                  Připravit
                </button>
              )}
            </div>
            {blocker && blocker !== "Oddíl už je na výpravě" && (
              <p className="text-roman-stone/45 mt-0.5 text-[11px]">
                {blocker}
                {cooldown > 0 && ` (${formatCountdown(cooldown)})`}
              </p>
            )}
            {isPlanning && (
              <ExpeditionPlanner settlement={settlement} id={id} onDone={() => setPlanning(null)} />
            )}
          </div>
        );
      })}
    </div>
  );
}
