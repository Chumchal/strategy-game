"use client";

import { ARCHITECT } from "@/config/architect";
import { STEWARD } from "@/config/steward";
import type { GameState, Settlement } from "@/core/types/game";
import { formatResourceAmounts } from "@/shared/utils/format";
import { describeArchitect } from "../utils/architectLabels";
import { hasTownHall } from "../utils/cityBonusUtils";
import { describePlan, needsAttention } from "../utils/stewardLabels";
import { getMilitaryNote, getStewardPlan } from "../utils/stewardPlanUtils";
import {
  getArchitectHireBlocker,
  getArchitectIdleReason,
  getHireBlocker,
  getStaffSalaries,
  getStewardedSettlements,
  getStewardLimit,
  getTownHallLevel,
} from "../utils/townHallUtils";
import { SECONDARY_BUTTON } from "@/shared/ui/buttonClasses";
import { CityFocusSection } from "./CityFocusSection";
import { SettlementLink } from "@/features/settlements/components/SettlementLink";

interface FigureProps {
  label: string;
  value: string;
  note: string;
}

// Jeden hlavní údaj přehledu
function Figure({ label, value, note }: FigureProps) {
  return (
    <div className="border-roman-stone-dark/40 flex flex-col gap-0.5 border px-3 py-2">
      <span className="text-roman-stone/60 text-xs">{label}</span>
      <span className="text-roman-gold text-base font-semibold">{value}</span>
      <span className="text-roman-stone/60 text-xs">{note}</span>
    </div>
  );
}

// Co přinese další úroveň radnice
function describeNextLevel(level: number): string {
  const next = level + 1;
  if (next > STEWARD.maxByLevel.length) return "Nejvyšší úroveň";
  const gains = [`správců ${STEWARD.maxByLevel[next - 1]}`];
  if (next === STEWARD.autoDrawLevel) gains.push("čerpání z pokladny");
  if (next === ARCHITECT.townHallLevel) gains.push("architekt");
  return `Úroveň ${next}: ${gains.join(", ")}`;
}

interface StaffRowProps {
  title: React.ReactNode;
  status: string;
  // Stav vyžaduje zásah hráče
  isWarning?: boolean;
  // Další upozornění pod stavem
  note?: string | null;
  action: string;
  actionLabel: string;
  onAction: () => void;
}

function StaffRow({
  title,
  status,
  isWarning,
  note,
  action,
  actionLabel,
  onAction,
}: StaffRowProps) {
  return (
    <div className="border-roman-stone-dark/30 flex items-center justify-between gap-3 border-b py-2 last:border-b-0">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm">{title}</span>
        <span className={`text-xs ${isWarning ? "text-amber-400/90" : "text-roman-stone/70"}`}>
          {status}
        </span>
        {note && <span className="text-xs text-amber-400/90">{note}</span>}
      </div>
      <button
        onClick={onAction}
        aria-label={actionLabel}
        className={`${SECONDARY_BUTTON} shrink-0`}
      >
        {action}
      </button>
    </div>
  );
}

interface TownHallOverviewProps {
  settlement: Settlement;
  gameState: GameState;
  onOpenSettlement: (settlementId: string) => void;
  onShowArchitect: () => void;
  // Otevře záložku správců s rozbaleným podsídlem
  onShowSteward: (settlementId: string) => void;
}

// Přehled Radnice: hlavní údaje, zaměření města a co právě dělají architekt a správci
export function TownHallOverview({
  settlement,
  gameState,
  onOpenSettlement,
  onShowArchitect,
  onShowSteward,
}: TownHallOverviewProps) {
  const { settlements, architect } = gameState;
  const level = getTownHallLevel(settlements);
  const limit = getStewardLimit(settlements);
  const subSettlements = settlements.filter((s) => s.parentId !== null);
  const stewardCount = getStewardedSettlements(settlements).length;
  const location = settlements.find((s) => s.id === architect?.settlementId);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-2 sm:grid-cols-3">
        <Figure
          label="Nejvyšší radnice"
          value={level > 0 ? `Úroveň ${level}` : "Žádná funkční"}
          note={describeNextLevel(level)}
        />
        <Figure
          label="Správci"
          value={`${stewardCount} z ${limit}`}
          note={`Podsídla bez správce: ${subSettlements.length - stewardCount}`}
        />
        <Figure
          label="Platy za minutu"
          value={formatResourceAmounts(getStaffSalaries(settlements, architect)) || "Žádné"}
          note={`V pokladně: ${formatResourceAmounts({ zlato: Math.floor(gameState.resources.zlato) }) || "0 zlata"}`}
        />
      </div>

      {hasTownHall(settlement) && (
        <CityFocusSection settlement={settlement} gameState={gameState} />
      )}

      <section className="flex flex-col">
        <h3 className="text-roman-stone text-xs tracking-wider uppercase">Architekt a správci</h3>
        <StaffRow
          title={
            architect && location ? (
              <>
                <SettlementLink settlement={location} onOpen={onOpenSettlement} />
                <span className="text-roman-stone/80 ml-2 text-xs">
                  {architect.name ? `architekt ${architect.name}` : "architekt"}
                </span>
              </>
            ) : (
              <span className="text-roman-stone">Architekt</span>
            )
          }
          status={
            architect
              ? describeArchitect(gameState)
              : (getArchitectHireBlocker(gameState) ?? "Bez architekta, můžeš ho najmout")
          }
          isWarning={
            architect !== undefined &&
            architect.secondsLeft <= 0 &&
            getArchitectIdleReason(gameState) !== null
          }
          action={architect ? "Spravovat" : "Zobrazit"}
          actionLabel="Zobrazit architekta"
          onAction={onShowArchitect}
        />
        {subSettlements.map((s) => {
          const plan = s.steward && getStewardPlan(gameState, s);
          return (
            <StaffRow
              key={s.id}
              title={
                <>
                  <SettlementLink settlement={s} onOpen={onOpenSettlement} />
                  {s.steward && (
                    <span className="text-roman-stone/80 ml-2 text-xs">
                      {s.steward.name ? `správce ${s.steward.name}` : "správce"}
                    </span>
                  )}
                </>
              }
              status={
                plan
                  ? describePlan(plan)
                  : (getHireBlocker(gameState, s) ?? "Bez správce, můžeš ho najmout")
              }
              isWarning={plan !== undefined && needsAttention(plan)}
              note={getMilitaryNote(gameState, s)}
              action={s.steward ? "Spravovat" : "Zobrazit"}
              actionLabel={`Zobrazit správce sídla ${s.name}`}
              onAction={() => onShowSteward(s.id)}
            />
          );
        })}
        {subSettlements.length === 0 && (
          <p className="text-roman-stone/60 py-2 text-xs">
            Zatím nemáš žádné podsídlo, o které by se správce staral.
          </p>
        )}
      </section>
    </div>
  );
}
