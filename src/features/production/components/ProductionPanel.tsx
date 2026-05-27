"use client";

import type { ProductionMultipliers, ResourceKey } from "@/core/types/game";

const RESOURCE_LABELS: Record<ResourceKey, string> = {
  jidlo: "Jídlo",
  drevo: "Dřevo",
  kamen: "Kámen",
  zelezo: "Železo",
  stribro: "Stříbro",
  zlato: "Zlato",
  vliv: "Vliv",
};

const RESOURCE_KEYS: ResourceKey[] = ["jidlo", "drevo", "kamen", "zelezo", "stribro", "zlato", "vliv"];

interface ProductionPanelProps {
  productionMultipliers: ProductionMultipliers;
}

export function ProductionPanel({ productionMultipliers }: ProductionPanelProps) {
  return (
    <div className="bg-roman-dark-lighter border border-roman-stone-dark/40 p-4 flex flex-col gap-3">
      <h3 className="text-roman-stone text-xs uppercase tracking-wider">Produkční multiplikátory</h3>
      <div className="flex flex-col gap-2">
        {RESOURCE_KEYS.map((key) => (
          <div key={key} className="flex justify-between">
            <span className="text-roman-stone/70 text-sm">{RESOURCE_LABELS[key]}</span>
            <span className="text-roman-gold font-semibold">×{productionMultipliers[key].toFixed(1)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
