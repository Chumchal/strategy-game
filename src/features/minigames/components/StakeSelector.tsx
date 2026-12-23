"use client";

import type { ResourceKey } from "@/core/types/game";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import { Slider } from "@/shared/ui/Slider";

interface StakeSelectorProps {
  resource: ResourceKey;
  value: number;
  min: number;
  max: number;
  available: number;
  winMultiplier: number;
  onChange: (value: number) => void;
}

// Výběr sázky před partií; horní mez omezuje i zásoba suroviny
export function StakeSelector({
  resource,
  value,
  min,
  max,
  available,
  winMultiplier,
  onChange,
}: StakeSelectorProps) {
  const label = RESOURCE_LABELS[resource];
  return (
    <div className="flex flex-col gap-2">
      <Slider label={`Sázka (${label})`} value={value} min={min} max={max} onChange={onChange} />
      <p className="text-roman-stone/50 text-xs">
        Máš {Math.floor(available)} · při výhře dostaneš zpět {value * winMultiplier}, při remíze{" "}
        {value}, při prohře sázka propadá.
      </p>
    </div>
  );
}
