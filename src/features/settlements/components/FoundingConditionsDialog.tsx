"use client";

import type { Age } from "@/core/types/game";
import type { ConditionDetail } from "@/features/age/utils/ageUtils";

const RESOURCE_LABELS: Record<string, string> = {
  jidlo: "Jídlo", drevo: "Dřevo", kamen: "Kámen",
  zelezo: "Železo", stribro: "Stříbro", zlato: "Zlato", vliv: "Vliv",
};

function formatLabel(label: string): string {
  if (label.startsWith("Surovina: ")) return RESOURCE_LABELS[label.replace("Surovina: ", "")] ?? label.replace("Surovina: ", "");
  return label;
}

function ConditionRow({ detail }: { detail: ConditionDetail }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className={detail.met ? "text-green-400" : "text-roman-stone/50"}>{detail.met ? "✓" : "✗"}</span>
      <span className="text-roman-stone/70 flex-1 truncate">{formatLabel(detail.label)}</span>
      <span className={detail.met ? "text-green-400" : "text-roman-stone/60"}>
        {Math.floor(detail.current)}/{detail.required}
      </span>
    </div>
  );
}

interface FoundingConditionsDialogProps {
  childAge: Age;
  details: ConditionDetail[];
  onClose: () => void;
}

export function FoundingConditionsDialog({ childAge, details, onClose }: FoundingConditionsDialogProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        className="bg-roman-dark border border-roman-gold/30 rounded-xl shadow-2xl shadow-black/80 p-5 w-72 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <h2 className="text-roman-gold font-semibold text-sm">Podmínky pro nové sídlo</h2>
          <p className="text-roman-stone/50 text-xs mt-0.5">{childAge}</p>
        </div>

        {details.length === 0 ? (
          <p className="text-roman-stone/60 text-xs">Žádné podmínky nejsou vyžadovány.</p>
        ) : (
          <div className="flex flex-col gap-1.5">
            {details.map((d, i) => <ConditionRow key={i} detail={d} />)}
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-1 w-full py-1.5 px-3 rounded text-xs font-semibold bg-roman-stone/20 text-roman-stone/70 hover:bg-roman-stone/30 transition-colors cursor-pointer"
        >
          Zavřít
        </button>
      </div>
    </div>
  );
}
