"use client";

import { useState } from "react";
import { Trash2, Check, X } from "lucide-react";
import { getDemolishTitle } from "@/features/buildings/utils/buildingLabels";

interface BuildingDemolishIconBtnProps {
  buildingKey: string;
  level: number;
  onConfirm: () => void;
}

export function BuildingDemolishIconBtn({
  buildingKey,
  level,
  onConfirm,
}: BuildingDemolishIconBtnProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="relative flex items-center">
      <button
        onClick={() => setConfirming((v) => !v)}
        className={`transition-colors ${confirming ? "text-red-400/80" : "text-roman-stone/35 hover:text-red-400/80"}`}
        title={getDemolishTitle(buildingKey, level)}
      >
        <Trash2 size={16} />
      </button>
      {confirming && (
        <div className="bg-roman-dark absolute top-1/2 right-full z-20 mr-1.5 flex -translate-y-1/2 items-center gap-1.5 rounded border border-red-800/60 px-2 py-1 whitespace-nowrap shadow-lg">
          <span className="text-[18px] text-red-300/80">Zbourat?</span>
          <button
            onClick={() => {
              onConfirm();
              setConfirming(false);
            }}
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
