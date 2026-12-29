"use client";

import { useState } from "react";
import { STEWARD } from "@/config/steward";
import { useGame } from "@/core/contexts/GameContext";
import type { GameState, ResourceAmounts, Settlement, Steward } from "@/core/types/game";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import {
  formatPercentChange,
  formatResourceAmounts,
  formatWholeNumber,
} from "@/shared/utils/format";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/shared/ui/buttonClasses";
import { OptionToggle } from "@/shared/ui/OptionToggle";
import { SettlementLink } from "@/features/settlements/components/SettlementLink";
import { describePlan, needsAttention } from "../utils/stewardLabels";
import { getMilitaryNote, getStewardPlan } from "../utils/stewardPlanUtils";
import {
  getDrawLimit,
  getDrawShare,
  getStewardRank,
  getStewardSalary,
  getStewardTrait,
  isAutoDrawing,
  isAutoDrawUnlocked,
} from "../utils/townHallUtils";

interface StewardCardProps {
  settlement: Settlement;
  steward: Steward;
  gameState: GameState;
  // Zda jsou vidět i volby a suroviny správce
  isOpen: boolean;
  onToggle: () => void;
  onOpenSettlement: (settlementId: string) => void;
}

// Správce jednoho podsídla: co smí dělat, jeho příděl a převod surovin z pokladny
export function StewardCard({
  settlement,
  steward,
  gameState,
  isOpen,
  onToggle,
  onOpenSettlement,
}: StewardCardProps) {
  const { setStewardOptions, setStewardDrawShare, allocateToSteward, dismissSteward } = useGame();
  // Množství, která hráč právě nastavuje k přidělení
  const [draft, setDraft] = useState<ResourceAmounts>({});

  const { resources, settlements } = gameState;
  const isDrawing = isAutoDrawing(steward, settlements);
  const plan = getStewardPlan(gameState, settlement);
  const militaryNote = getMilitaryNote(gameState, settlement);
  const trait = getStewardTrait(steward);
  const rank = getStewardRank(steward);
  const canDraw = isAutoDrawUnlocked(settlements);
  const getMax = (key: keyof ResourceAmounts) => Math.max(0, Math.floor(resources[key]));
  const getDraft = (key: keyof ResourceAmounts) => Math.min(draft[key] ?? 0, getMax(key));
  const amounts: ResourceAmounts = Object.fromEntries(
    STEWARD.resources.map((key) => [key, getDraft(key)])
  );
  const hasDraft = STEWARD.resources.some((key) => getDraft(key) > 0);
  const hasBudget = STEWARD.resources.some((key) => steward.budget[key] > 0);
  const setOptions = (options: Parameters<typeof setStewardOptions>[1]) =>
    setStewardOptions(settlement.id, options);

  return (
    <div className="border-roman-stone-dark/50 flex flex-col gap-2 border p-3">
      <div className="flex items-baseline justify-between gap-2">
        <SettlementLink settlement={settlement} onOpen={onOpenSettlement} />
        <button
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-label={`${isOpen ? "Sbalit" : "Nastavit"} správce sídla ${settlement.name}`}
          className={SECONDARY_BUTTON}
        >
          {isOpen ? "Sbalit" : "Nastavit"}
        </button>
      </div>
      <p className="text-roman-stone/60 text-xs" title={trait?.description}>
        <span className="text-roman-stone">{steward.name ?? "Správce"}</span>
        {trait && ` · ${trait.label.toLowerCase()}`}
        {` · ${rank.label} (stavby: ${steward.experience ?? 0}`}
        {rank.costDiscount > 0 && `, cena ${formatPercentChange(-rank.costDiscount)}`})
        {` · plat ${formatResourceAmounts(getStewardSalary(steward))}/min`}
      </p>
      <p
        className={`text-xs ${needsAttention(plan) ? "text-amber-400/90" : "text-roman-stone/70"}`}
      >
        {describePlan(plan)}
      </p>
      {militaryNote && <p className="text-xs text-amber-400/90">{militaryNote}</p>}
      {isOpen && (
        <>
          <div className="flex flex-wrap gap-4">
            <OptionToggle
              label="Vylepšovat budovy"
              checked={steward.upgrade}
              onChange={(upgrade) => setOptions({ upgrade })}
            />
            <OptionToggle
              label="Stavět nové budovy"
              checked={steward.build}
              onChange={(build) => setOptions({ build })}
            />
            <OptionToggle
              label={
                canDraw
                  ? "Čerpat suroviny z pokladny"
                  : `Čerpat suroviny z pokladny (od radnice úrovně ${STEWARD.autoDrawLevel})`
              }
              checked={steward.autoDraw ?? false}
              disabled={!canDraw && !steward.autoDraw}
              onChange={(autoDraw) => setOptions({ autoDraw })}
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="text-roman-stone/50 grid grid-cols-[4rem_4.5rem_1fr_6rem] gap-2 text-xs">
              <span />
              <span className="text-right">Má</span>
              <span>{isDrawing ? "Nejvýš z pokladny na jednu stavbu" : "Přidělit z pokladny"}</span>
              <span />
            </div>
            {STEWARD.resources.map((key) => (
              <div
                key={key}
                className="grid grid-cols-[4rem_4.5rem_1fr_6rem] items-center gap-2 text-xs"
              >
                <span className="text-roman-stone/80">{RESOURCE_LABELS[key]}</span>
                <span className="text-roman-gold text-right">
                  {formatWholeNumber(steward.budget[key])}
                </span>
                {isDrawing ? (
                  <>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={STEWARD.drawShareStep * 100}
                      value={Math.round(getDrawShare(steward, key) * 100)}
                      onChange={(e) =>
                        setStewardDrawShare(settlement.id, key, Number(e.target.value) / 100)
                      }
                      aria-label={`Nejvyšší podíl z pokladny: ${RESOURCE_LABELS[key]}`}
                      className="accent-roman-gold w-full cursor-pointer"
                    />
                    <span className="text-roman-stone/70 text-right whitespace-nowrap">
                      {Math.round(getDrawShare(steward, key) * 100)} % (
                      {formatWholeNumber(getDrawLimit(gameState, steward, key))})
                    </span>
                  </>
                ) : (
                  <>
                    <input
                      type="range"
                      min={0}
                      max={getMax(key)}
                      value={getDraft(key)}
                      disabled={getMax(key) === 0}
                      onChange={(e) => setDraft({ ...draft, [key]: Number(e.target.value) })}
                      aria-label={`Přidělit: ${RESOURCE_LABELS[key]}`}
                      className="accent-roman-gold w-full cursor-pointer"
                    />
                    <span className="text-roman-stone/70 text-right">
                      {getDraft(key) > 0 && `+${formatWholeNumber(getDraft(key))}`}
                    </span>
                  </>
                )}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <div className="flex gap-1.5">
              <button
                onClick={() => setOptions({ paused: !steward.paused })}
                className={SECONDARY_BUTTON}
                title="Během volna správce nestaví a nebere plat"
              >
                {steward.paused ? "Povolat zpět" : "Dát volno"}
              </button>
              <button
                onClick={() => dismissSteward(settlement.id)}
                className={SECONDARY_BUTTON}
                title="Zbylé suroviny se vrátí do pokladny, správcova zkušenost ale zanikne"
              >
                Propustit
              </button>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() =>
                  allocateToSteward(
                    settlement.id,
                    Object.fromEntries(STEWARD.resources.map((key) => [key, -steward.budget[key]]))
                  )
                }
                disabled={!hasBudget}
                className={SECONDARY_BUTTON}
              >
                Vzít vše zpět
              </button>
              {!isDrawing && (
                <button
                  onClick={() => {
                    allocateToSteward(settlement.id, amounts);
                    setDraft({});
                  }}
                  disabled={!hasDraft}
                  className={PRIMARY_BUTTON}
                >
                  Přidělit
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
