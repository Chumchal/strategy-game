"use client";

import { RESOURCE_LABELS } from "@/shared/constants/labels";
import type { MinigameStatus } from "../types";
import { formatCooldown } from "../utils/formatCooldown";
import { ResourceAmountList } from "./RewardSummary";

interface MinigameCardProps {
  status: MinigameStatus;
  onOpen: () => void;
}

// Karta minihry v přehledu: předobraz, odměna, sázka a dostupnost
export function MinigameCard({ status, onOpen }: MinigameCardProps) {
  const { definition, rules, unlocked, cooldownRemaining } = status;
  const ready = unlocked && cooldownRemaining === 0;

  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={!unlocked}
      className={`bg-roman-dark-lighter flex flex-col gap-3 rounded-lg border p-4 text-left transition-colors ${
        unlocked
          ? "border-roman-stone-dark/40 hover:border-roman-gold/40 cursor-pointer"
          : "border-roman-stone-dark/20 cursor-not-allowed opacity-50"
      }`}
    >
      {/* Název a stav */}
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-roman-gold text-base font-semibold tracking-wide">{definition.name}</h2>
        <span
          className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] tracking-wider uppercase ${
            !unlocked
              ? "bg-roman-stone-dark/30 text-roman-stone/60"
              : ready
                ? "bg-green-900/40 text-green-300"
                : "bg-amber-900/40 text-amber-300"
          }`}
        >
          {!unlocked ? "Zamčeno" : ready ? "Připraveno" : formatCooldown(cooldownRemaining)}
        </span>
      </div>

      <p className="text-roman-stone/50 text-xs italic">{definition.origin}</p>
      <p className="text-roman-stone/80 text-sm">{definition.description}</p>

      {/* Odměna a sázka */}
      <div className="border-roman-stone-dark/30 mt-auto flex flex-col gap-1 border-t pt-2 text-xs">
        <div className="flex justify-between gap-2">
          <span className="text-roman-stone/50">Výhra</span>
          <ResourceAmountList amounts={rules.reward.win} />
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-roman-stone/50">Sázka</span>
          <span className="text-roman-stone/80">
            {RESOURCE_LABELS[rules.stake.resource]} až {rules.stake.max}, výhra ×
            {rules.stake.winMultiplier}
          </span>
        </div>
        {!unlocked && <span className="text-red-400/80">Vyžaduje věk sídla {rules.minAge}</span>}
      </div>
    </button>
  );
}
