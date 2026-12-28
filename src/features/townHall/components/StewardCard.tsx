"use client";

import { useState } from "react";
import { STEWARD } from "@/config/steward";
import { useGame } from "@/core/contexts/GameContext";
import type { GameState, ResourceAmounts, Settlement, Steward } from "@/core/types/game";
import { getBuildingName } from "@/features/buildings/utils/configUtils";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import { formatWholeNumber } from "@/shared/utils/format";
import { SettlementLink } from "./SettlementLink";
import { getStewardPlan } from "../utils/stewardPlanUtils";
import type { StewardPlan } from "../utils/stewardPlanUtils";
import {
  getDrawLimit,
  getDrawShare,
  isAutoDrawing,
  isAutoDrawUnlocked,
} from "../utils/townHallUtils";

const BUTTON_CLASSES =
  "border-roman-stone-dark/50 text-roman-stone/70 hover:border-roman-gold/60 hover:text-roman-gold border px-2 py-1 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40";

// Co správce právě dělá nebo proč čeká
function describePlan(plan: StewardPlan): string {
  if (plan.type === "wait") return plan.reason;
  const name = getBuildingName(plan.buildingKey);
  return plan.type === "build"
    ? `Chystá se stavět: ${name}`
    : `Chystá: ${name} na úroveň ${plan.level}`;
}

interface OptionToggleProps {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

function OptionToggle({ label, checked, disabled = false, onChange }: OptionToggleProps) {
  return (
    <label
      className={`text-roman-stone/80 flex items-center gap-1.5 text-xs ${
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="accent-roman-gold"
      />
      {label}
    </label>
  );
}

interface StewardCardProps {
  settlement: Settlement;
  steward: Steward;
  gameState: GameState;
  onOpenSettlement: (settlementId: string) => void;
}

// Správce jednoho podsídla: co smí dělat, jeho příděl a převod surovin z pokladny
export function StewardCard({
  settlement,
  steward,
  gameState,
  onOpenSettlement,
}: StewardCardProps) {
  const { setStewardOptions, setStewardDrawShare, allocateToSteward, dismissSteward } = useGame();
  // Množství, která hráč právě nastavuje k přidělení
  const [draft, setDraft] = useState<ResourceAmounts>({});

  const { resources, settlements } = gameState;
  const isDrawing = isAutoDrawing(steward, settlements);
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
        <div className="flex gap-1.5">
          <button
            onClick={() => setOptions({ paused: !steward.paused })}
            className={BUTTON_CLASSES}
            title="Během volna správce nestaví a nebere plat"
          >
            {steward.paused ? "Povolat zpět" : "Dát volno"}
          </button>
          <button
            onClick={() => dismissSteward(settlement.id)}
            className={BUTTON_CLASSES}
            title="Zbylé suroviny se vrátí do pokladny"
          >
            Propustit
          </button>
        </div>
      </div>
      <p className="text-roman-stone/70 text-xs">
        {describePlan(getStewardPlan(gameState, settlement))}
      </p>
      <div className="flex flex-wrap gap-4">
        <OptionToggle
          label="Vylepšovat budovy"
          checked={steward.upgrade}
          onChange={(upgrade) => setOptions({ upgrade })}
        />
        <OptionToggle
          label="Stavět nové budovy (místo vybírá náhodně)"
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
      <div className="flex justify-end gap-2">
        <button
          onClick={() =>
            allocateToSteward(
              settlement.id,
              Object.fromEntries(STEWARD.resources.map((key) => [key, -steward.budget[key]]))
            )
          }
          disabled={!hasBudget}
          className={BUTTON_CLASSES}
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
            className="border-roman-gold/50 bg-roman-gold/15 text-roman-gold hover:bg-roman-gold/25 border px-3 py-1 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40"
          >
            Přidělit
          </button>
        )}
      </div>
    </div>
  );
}
