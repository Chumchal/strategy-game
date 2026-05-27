"use client";

import { useEffect, useState } from "react";
import { getConstructionProgress, getConstructionRemaining } from "@/features/construction/utils/constructionUtils";
import type { Construction } from "@/core/types/game";

interface ConstructionProgressProps {
  construction: Construction;
  label?: string;
}

export function ConstructionProgress({ construction, label = "Staví se" }: ConstructionProgressProps) {
  const [, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 500);
    return () => clearInterval(interval);
  }, []);

  const progress = getConstructionProgress(construction);
  const remaining = getConstructionRemaining(construction);

  return (
    <div className="flex flex-col gap-1 w-full">
      <div className="flex items-center justify-between gap-1">
        <span className="text-amber-400/80 text-xs">{label}</span>
        <span className="text-roman-stone/60 text-xs shrink-0">{remaining} s</span>
      </div>
      <div className="h-1.5 w-full bg-roman-stone-dark/30 rounded-full overflow-hidden">
        <div
          className="h-full bg-amber-500/70 rounded-full transition-all duration-500"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>
    </div>
  );
}
