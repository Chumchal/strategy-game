"use client";

import { useRerenderInterval } from "@/core/hooks/useRerenderInterval";
import {
  getConstructionProgress,
  getConstructionRemaining,
} from "@/features/construction/utils/constructionUtils";
import type { Construction } from "@/core/types/game";

interface ConstructionProgressProps {
  construction: Construction;
  label?: string;
}

export function ConstructionProgress({
  construction,
  label = "Staví se",
}: ConstructionProgressProps) {
  useRerenderInterval(500);

  const progress = getConstructionProgress(construction);
  const remaining = getConstructionRemaining(construction);

  return (
    <div className="flex w-full flex-col gap-1">
      <div className="flex items-center justify-between gap-1">
        <span className="text-xs text-amber-400/80">{label}</span>
        <span className="text-roman-stone/60 shrink-0 text-xs">{remaining} s</span>
      </div>
      <div className="bg-roman-stone-dark/30 h-1.5 w-full overflow-hidden rounded-full">
        <div
          className="h-full rounded-full bg-amber-500/70 transition-all duration-500"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>
    </div>
  );
}
