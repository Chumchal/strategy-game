"use client";

import { useState } from "react";
import type { Age, ResourceKey } from "@/core/types/game";

const RESOURCE_LABELS: Partial<Record<ResourceKey, string>> = {
  jidlo: "Jídlo",
  drevo: "Dřevo",
  kamen: "Kámen",
  zelezo: "Železo",
  stribro: "Stříbro",
  zlato: "Zlato",
  vliv: "Vliv",
};

interface FoundSettlementModalProps {
  parentName: string;
  newAge: Age;
  resourceCost?: Partial<Record<ResourceKey, number>>;
  onConfirm: (name: string) => void;
  onCancel: () => void;
}

export function FoundSettlementModal({ parentName, newAge, resourceCost, onConfirm, onCancel }: FoundSettlementModalProps) {
  const [name, setName] = useState("");
  const isValid = name.trim().length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-roman-dark-lighter border border-roman-stone-dark/60 p-6 flex flex-col gap-4 min-w-[320px]">
        <h2 className="text-roman-gold font-semibold text-lg">Založ novou {newAge}</h2>
        <p className="text-roman-stone/70 text-sm">Pod sídlem <span className="text-roman-stone">{parentName}</span></p>
        <input
          type="text"
          className="bg-roman-dark border border-roman-stone-dark/60 text-roman-stone px-3 py-2 text-sm focus:outline-none focus:border-roman-gold/60"
          placeholder="Název sídla..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && isValid) onConfirm(name.trim());
            if (e.key === "Escape") onCancel();
          }}
          autoFocus
        />
        {resourceCost && Object.keys(resourceCost).length > 0 && (
          <div className="flex flex-col gap-1">
            <p className="text-roman-stone/50 text-xs uppercase tracking-wider">Náklady na založení</p>
            {(Object.entries(resourceCost) as [ResourceKey, number][]).map(([key, amount]) => (
              <div key={key} className="flex justify-between text-sm">
                <span className="text-roman-stone/70">{RESOURCE_LABELS[key] ?? key}</span>
                <span className="text-roman-gold">{amount.toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-2 justify-end">
          <button
            className="px-4 py-2 text-sm text-roman-stone/70 hover:text-roman-stone border border-roman-stone-dark/40 hover:border-roman-stone-dark/70 transition-colors"
            onClick={onCancel}
          >
            Zrušit
          </button>
          <button
            className="px-4 py-2 text-sm text-roman-dark bg-roman-gold hover:bg-roman-gold/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            onClick={() => onConfirm(name.trim())}
            disabled={!isValid}
          >
            Založ
          </button>
        </div>
      </div>
    </div>
  );
}
