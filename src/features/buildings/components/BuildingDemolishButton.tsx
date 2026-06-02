"use client";

import { useState } from "react";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import type { ResourceKey } from "@/core/types/game";

interface BuildingDemolishButtonProps {
  buildingName: string;
  refund: Partial<Record<ResourceKey, number>>;
  onConfirm: () => void;
}

export function BuildingDemolishButton({ buildingName, refund, onConfirm }: BuildingDemolishButtonProps) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    const refundEntries = Object.entries(refund).filter(([, v]) => (v ?? 0) > 0) as [ResourceKey, number][];
    return (
      <div className="flex flex-col gap-1.5 p-2 border border-red-800/50 rounded bg-red-950/30">
        <span className="text-red-300/80 text-xs">Zbourat {buildingName}?</span>
        {refundEntries.length > 0 && (
          <span className="text-roman-stone/50 text-xs">
            Vráceno: {refundEntries.map(([k, v]) => `${RESOURCE_LABELS[k]}: ${v}`).join(", ")}
          </span>
        )}
        <div className="flex gap-1">
          <button
            onClick={() => { onConfirm(); setConfirming(false); }}
            className="flex-1 text-xs px-2 py-1 bg-red-900/60 border border-red-700/60 text-red-300 hover:bg-red-900/80 transition-colors rounded"
          >
            Potvrdit
          </button>
          <button
            onClick={() => setConfirming(false)}
            className="flex-1 text-xs px-2 py-1 border border-roman-stone-dark/40 text-roman-stone/50 hover:text-roman-stone/80 transition-colors rounded"
          >
            Zrušit
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="w-full text-xs px-2 py-1.5 border border-red-800/50 text-red-400/70 hover:bg-red-950/40 hover:text-red-400 transition-colors rounded"
    >
      Zbourat
    </button>
  );
}
