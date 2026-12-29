"use client";

import { useState } from "react";
import { ARCHITECT, ARCHITECT_SPECIALTIES } from "@/config/architect";
import { useGame } from "@/core/contexts/GameContext";
import type { Architect, GameState, Settlement } from "@/core/types/game";
import { formatCountdown } from "@/features/military/utils/formatUtils";
import { formatPercentChange, formatResourceAmounts } from "@/shared/utils/format";
import { describeArchitect } from "../utils/architectLabels";
import { getArchitectTemplate, getLayoutTemplate } from "../utils/layoutUtils";
import {
  getArchitectCandidates,
  getArchitectHireBlocker,
  getArchitectStats,
  getArchitectTravelTime,
  isArchitectUnlocked,
} from "../utils/townHallUtils";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "./buttonClasses";
import { CandidateCard } from "./CandidateCard";
import { CityPlans } from "./CityPlans";
import { HelpNote } from "./HelpNote";
import { OptionToggle } from "./OptionToggle";
import { SettlementLink } from "./SettlementLink";

const SELECT_CLASSES =
  "border-roman-stone-dark/50 bg-roman-dark text-roman-stone min-w-0 flex-1 border px-1 py-1 text-xs";

function describeDiscounts({ costDiscount, timeDiscount }: ReturnType<typeof getArchitectStats>) {
  return `Cena staveb ${formatPercentChange(-costDiscount)}, doba ${formatPercentChange(-timeDiscount)}`;
}

interface SettlementSelectProps {
  label: string;
  settlements: Settlement[];
  value: string;
  onChange: (settlementId: string) => void;
}

function SettlementSelect({ label, settlements, value, onChange }: SettlementSelectProps) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={SELECT_CLASSES}
    >
      {settlements.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name} ({s.age})
        </option>
      ))}
    </select>
  );
}

interface ArchitectCardProps {
  architect: Architect;
  location: Settlement;
  gameState: GameState;
  onOpenSettlement: (settlementId: string) => void;
}

// Najatý architekt: kde je, podle čeho staví a kam ho poslat dál
function ArchitectCard({ architect, location, gameState, onOpenSettlement }: ArchitectCardProps) {
  const { dismissArchitect, assignArchitect, setArchitectPlan, setArchitectRebuild } = useGame();
  const [chosenId, setChosenId] = useState<string | null>(null);
  const targets = gameState.settlements.filter((s) => s.id !== architect.settlementId);
  const target = targets.find((s) => s.id === chosenId) ?? targets[0];
  const plans = gameState.cityPlans ?? [];
  const stats = getArchitectStats(architect.specialty);
  const specialty = architect.specialty && ARCHITECT_SPECIALTIES[architect.specialty];
  const hasTemplate = getArchitectTemplate(gameState) !== null;
  const defaultTemplate = getLayoutTemplate(gameState.settlements, architect.settlementId);

  return (
    <div className="border-roman-stone-dark/50 flex flex-col gap-2 border p-3">
      <div className="flex items-baseline justify-between gap-2">
        <SettlementLink settlement={location} onOpen={onOpenSettlement} />
        <button onClick={() => dismissArchitect()} className={SECONDARY_BUTTON}>
          Propustit architekta
        </button>
      </div>
      <p className="text-roman-stone/60 text-xs" title={specialty?.description}>
        <span className="text-roman-stone">{architect.name ?? "Architekt"}</span>
        {specialty && ` · ${specialty.label.toLowerCase()}`}
        {` · ${describeDiscounts(stats).toLowerCase()} · plat ${formatResourceAmounts(stats.salary)}/min`}
      </p>
      <p className="text-roman-stone/70 text-xs">{describeArchitect(gameState)}</p>

      <label className="text-roman-stone/80 flex items-center gap-2 text-xs">
        <span className="w-20 shrink-0">Staví podle</span>
        <select
          value={architect.planId ?? ""}
          onChange={(e) => setArchitectPlan(e.target.value || undefined)}
          className={SELECT_CLASSES}
        >
          <option value="">
            {defaultTemplate
              ? `sídla s nejvyšší radnicí (${defaultTemplate.name})`
              : "– vyber uložený plán –"}
          </option>
          {plans.map(({ id, name }) => (
            <option key={id} value={id}>
              plánu {name}
            </option>
          ))}
        </select>
      </label>
      {!hasTemplate && (
        <p className="text-xs text-amber-400/90">
          Nejvyšší radnici má právě toto sídlo, takže samo sobě vzorem být nemůže. Vyber uložený
          plán; slevy platí i bez něj.
        </p>
      )}
      <OptionToggle
        label={`Přestavovat sídlo podle vzoru (jeden přesun ${formatResourceAmounts(stats.rebuildCost)})`}
        title={`Každých ${stats.rebuildSeconds} sekund přesune jednu budovu na místo, které jí určuje vzor`}
        checked={architect.rebuild}
        disabled={!hasTemplate && !architect.rebuild}
        onChange={setArchitectRebuild}
      />

      {target && (
        <div className="text-roman-stone/80 flex items-center gap-2 text-xs">
          <span className="w-20 shrink-0">Poslat do</span>
          <SettlementSelect
            label="Nové sídlo architekta"
            settlements={targets}
            value={target.id}
            onChange={setChosenId}
          />
          <button
            onClick={() => assignArchitect(target.id)}
            className={`${PRIMARY_BUTTON} shrink-0`}
          >
            Vyslat (cesta {formatCountdown(getArchitectTravelTime(gameState, target.id))})
          </button>
        </div>
      )}
    </div>
  );
}

interface ArchitectSectionProps {
  // Sídlo, ze kterého se okno otevřelo
  settlement: Settlement;
  gameState: GameState;
  onOpenSettlement: (settlementId: string) => void;
}

// Architekt říše: najmutí, přidělení k sídlu a uložené plány měst
export function ArchitectSection({
  settlement,
  gameState,
  onOpenSettlement,
}: ArchitectSectionProps) {
  const { hireArchitect } = useGame();
  const [chosenId, setChosenId] = useState(settlement.id);
  const { architect, settlements } = gameState;
  const location = settlements.find((s) => s.id === architect?.settlementId);
  const blocker = getArchitectHireBlocker(gameState);

  return (
    <section className="flex flex-col gap-4">
      <HelpNote title="Jak architekt funguje">
        Říše může mít jediného architekta. V sídle, kde pracuje, jsou stavby levnější a rychlejší
        podle jeho odbornosti a správce nové budovy rozmisťuje podle vzoru místo náhodně. Najmutí
        stojí {formatResourceAmounts(ARCHITECT.hireCost)}, plat za minutu bývá{" "}
        {formatResourceAmounts(ARCHITECT.salary)}.
      </HelpNote>
      {architect && location ? (
        <ArchitectCard
          architect={architect}
          location={location}
          gameState={gameState}
          onOpenSettlement={onOpenSettlement}
        />
      ) : (
        <div className="border-roman-stone-dark/30 flex flex-col gap-2 border px-3 py-2">
          {blocker && <span className="text-roman-stone/50 text-xs">{blocker}</span>}
          {isArchitectUnlocked(settlements) && (
            <>
              <label className="text-roman-stone/80 flex items-center gap-2 text-xs">
                <span className="w-20 shrink-0">Nastoupí do</span>
                <SettlementSelect
                  label="Sídlo architekta"
                  settlements={settlements}
                  value={chosenId}
                  onChange={setChosenId}
                />
              </label>
              <div className="grid gap-2 sm:grid-cols-3">
                {getArchitectCandidates(gameState).map(({ name, specialty }, index) => {
                  const { label, description } = ARCHITECT_SPECIALTIES[specialty];
                  const stats = getArchitectStats(specialty);
                  return (
                    <CandidateCard
                      key={name}
                      name={name}
                      label={label}
                      description={description}
                      details={describeDiscounts(stats)}
                      salary={stats.salary}
                      blocker={blocker}
                      onHire={() => hireArchitect(chosenId, index)}
                    />
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
      {(architect || isArchitectUnlocked(settlements)) && (
        <CityPlans settlement={settlement} gameState={gameState} />
      )}
    </section>
  );
}
