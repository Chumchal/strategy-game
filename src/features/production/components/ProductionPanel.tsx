"use client";

import { RESOURCE_KEYS } from "@/core/types/game";
import type { ProductionMultipliers } from "@/core/types/game";
import { RESOURCE_LABELS } from "@/shared/constants/labels";

interface ProductionPanelProps {
  productionMultipliers: ProductionMultipliers;
}

export function ProductionPanel({ productionMultipliers }: ProductionPanelProps) {
  return (
    <div className="bg-roman-dark-lighter border-roman-stone-dark/40 flex flex-col gap-3 border p-4">
      <h3 className="text-roman-stone text-xs tracking-wider uppercase">
        Produkční multiplikátory
      </h3>
      <div className="flex flex-col gap-2">
        {RESOURCE_KEYS.map((key) => (
          <div key={key} className="flex justify-between">
            <span className="text-roman-stone/70 text-sm">{RESOURCE_LABELS[key]}</span>
            <span className="text-roman-gold font-semibold">
              ×{productionMultipliers[key].toFixed(1)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
