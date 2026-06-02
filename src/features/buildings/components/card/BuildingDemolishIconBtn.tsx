"use client";

import { useState } from "react";
import { Trash2, Check, X } from "lucide-react";
import { getDemolishRefund } from "@/features/buildings/utils/buildingUtils";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import type { ResourceKey } from "@/core/types/game";

interface BuildingDemolishIconBtnProps {
  buildingKey: string;
  level: number;
  onConfirm: () => void;
}

export function BuildingDemolishIconBtn({ buildingKey, level, onConfirm }: BuildingDemolishIconBtnProps) {
  const [confirming, setConfirming] = useState(false);
  const refund = getDemolishRefund(buildingKey, level);
  const refundTitle = (Object.entries(refund) as [ResourceKey, number][])
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `${RESOURCE_LABELS[k]}: ${v}`)
    .join(", ");

  return (
    <div className="relative flex items-center">
      <button
        onClick={() => setConfirming((v) => !v)}
        className={`transition-colors ${confirming ? "text-red-400/80" : "text-roman-stone/35 hover:text-red-400/80"}`}
        title={refundTitle ? `Zbourat (vráceno: ${refundTitle})` : "Zbourat"}
      >
        <Trash2 size={16} />
      </button>
      {confirming && (
        <div className="bg-roman-dark absolute top-1/2 right-full z-20 mr-1.5 flex -translate-y-1/2 items-center gap-1.5 rounded border border-red-800/60 px-2 py-1 whitespace-nowrap shadow-lg">
          <span className="text-[18px] text-red-300/80">Zbourat?</span>
          <button
            onClick={() => { onConfirm(); setConfirming(false); }}
            className="text-red-400 transition-colors hover:text-red-300"
            title="Potvrdit"
          >
            <Check size={20} />
          </button>
          <button
            onClick={() => setConfirming(false)}
            className="text-roman-stone/50 hover:text-roman-stone/80 transition-colors"
            title="Zrušit"
          >
            <X size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
