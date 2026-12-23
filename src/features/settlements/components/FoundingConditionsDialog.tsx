"use client";

import type { Age } from "@/core/types/game";
import { ConditionList } from "@/features/age/components/ConditionRow";
import type { ConditionDetail } from "@/features/age/types";

interface FoundingConditionsDialogProps {
  childAge: Age;
  details: ConditionDetail[];
  onClose: () => void;
}

export function FoundingConditionsDialog({
  childAge,
  details,
  onClose,
}: FoundingConditionsDialogProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        className="bg-roman-dark border-roman-gold/30 flex w-72 flex-col gap-4 rounded-xl border p-5 shadow-2xl shadow-black/80"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <h2 className="text-roman-gold text-sm font-semibold">Podmínky pro nové sídlo</h2>
          <p className="text-roman-stone/50 mt-0.5 text-xs">{childAge}</p>
        </div>

        {details.length === 0 ? (
          <p className="text-roman-stone/60 text-xs">Žádné podmínky nejsou vyžadovány.</p>
        ) : (
          <div className="flex flex-col gap-1.5">
            <ConditionList details={details} />
          </div>
        )}

        <button
          onClick={onClose}
          className="bg-roman-stone/20 text-roman-stone/70 hover:bg-roman-stone/30 mt-1 w-full cursor-pointer rounded px-3 py-1.5 text-xs font-semibold transition-colors"
        >
          Zavřít
        </button>
      </div>
    </div>
  );
}
