"use client";

import { NEEDS, SATISFACTION } from "@/config/satisfaction";
import type { GameState, Settlement } from "@/core/types/game";
import { POPULATION_CLASSES } from "@/core/utils/population";
import { POPULATION_LABELS } from "@/shared/constants/labels";
import { formatPercentChange, formatWholeNumber } from "@/shared/utils/format";
import { getTriumphSatisfactionBonus } from "@/features/military/utils/triumphUtils";
import { getEffectsSatisfactionBonus } from "@/features/townHall/utils/cityBonusUtils";
import { getStewardSatisfactionBonus } from "@/features/townHall/utils/townHallUtils";
import { getSatisfactionEffect } from "../utils/satisfactionEffects";
import {
  getFoodFulfilment,
  getNeedAdvice,
  getNeedStatuses,
  getTargetSatisfaction,
  isClassNeed,
} from "../utils/satisfactionUtils";
import type { NeedStatus } from "../utils/satisfactionUtils";
import { getSatisfactionColor } from "./satisfactionColors";

const TREND_LABELS = { up: "▲ roste", down: "▼ klesá", steady: "beze změny" };

function getTrend(satisfaction: number, target: number): keyof typeof TREND_LABELS {
  if (Math.abs(target - satisfaction) < 0.5) return "steady";
  return target > satisfaction ? "up" : "down";
}

// Nesplněná potřeba je červeně, u jídla a bezpečí se místo počtu lidí ukazují procenta
function NeedChip({ need }: { need: NeedStatus }) {
  const isMet = need.fulfilment >= 1;
  const value =
    need.key === "jidlo" || need.key === "bezpeci"
      ? `${Math.floor(need.fulfilment * 100)} %`
      : `${need.capacity}/${need.demand}`;

  return (
    <span
      className={`rounded px-1.5 py-0.5 text-xs whitespace-nowrap ${
        isMet ? "bg-green-900/30 text-green-400" : "bg-red-900/30 text-red-400"
      }`}
    >
      {NEEDS[need.key].label} {value}
    </span>
  );
}

interface SatisfactionPanelProps {
  settlement: Settlement;
  gameState: GameState;
}

// Spokojenost tříd, jejich potřeby a rady, jak splnit ty chybějící
export function SatisfactionPanel({ settlement, gameState }: SatisfactionPanelProps) {
  const needs = getNeedStatuses(settlement, getFoodFulfilment(gameState));
  const triumphBonus = getTriumphSatisfactionBonus(settlement);
  const stewardBonus = getStewardSatisfactionBonus(settlement, gameState.settlements);
  const target = getTargetSatisfaction(
    needs,
    triumphBonus + getEffectsSatisfactionBonus(settlement) + stewardBonus
  );
  const classes = POPULATION_CLASSES.filter(
    (cls) => settlement.population[cls] + settlement.departed[cls] > 0
  );
  const unmetNeeds = needs.filter(({ fulfilment }) => fulfilment < 1);

  return (
    <div className="bg-roman-dark-lighter border-roman-stone-dark/40 flex flex-col gap-3 border p-4">
      <h3 className="text-roman-stone text-xs tracking-wider uppercase">Spokojenost</h3>
      {triumphBonus > 0 && (
        <p className="text-roman-gold text-xs">Oslavy triumfu: spokojenost +{triumphBonus}</p>
      )}

      {stewardBonus > 0 && (
        <p className="text-roman-gold text-xs">Oblíbený správce: spokojenost +{stewardBonus}</p>
      )}

      {(settlement.effects ?? [])
        .filter((effect) => effect.satisfaction)
        .map(({ label, satisfaction = 0 }) => (
          <p key={label} className="text-roman-gold text-xs">
            {label}: spokojenost {satisfaction > 0 && "+"}
            {satisfaction}
          </p>
        ))}

      {/* Třídy */}
      {classes.map((cls) => {
        const satisfaction = settlement.satisfaction[cls];
        return (
          <div key={cls} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-roman-stone/80 text-sm">{POPULATION_LABELS[cls]}</span>
              <span className="text-roman-stone/50 text-xs">
                {TREND_LABELS[getTrend(satisfaction, target[cls])]}
                <span
                  className={`ml-2 text-sm font-semibold ${getSatisfactionColor(satisfaction)}`}
                >
                  {formatWholeNumber(satisfaction)} %
                </span>
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {needs
                .filter(({ key }) => isClassNeed(key, cls))
                .map((need) => (
                  <NeedChip key={need.key} need={need} />
                ))}
            </div>
            <span className="text-roman-stone/50 text-xs">
              Výkon v budovách: {formatPercentChange(getSatisfactionEffect(satisfaction))}
            </span>
            {satisfaction < SATISFACTION.leaveBelow && (
              <span className="text-xs text-red-400">Lidé bez práce odcházejí</span>
            )}
          </div>
        );
      })}

      {/* Rady k nesplněným potřebám */}
      {unmetNeeds.length > 0 && (
        <div className="border-roman-stone-dark/40 flex flex-col gap-1 border-t pt-2">
          {unmetNeeds.map(({ key }) => (
            <span key={key} className="text-roman-stone/60 text-xs">
              <span className="text-roman-stone/80">{NEEDS[key].label}:</span>{" "}
              {getNeedAdvice(key, settlement.age)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
