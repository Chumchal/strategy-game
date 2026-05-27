"use client";

import { getBuildingConfig } from "@/features/buildings/utils/buildingUtils";
import { CATEGORY_LABELS } from "@/shared/constants/labels";
import type { GridId } from "@/core/types/game";
import type { GridCellRule } from "@/config/buildings/grid";

interface DialogHeaderProps {
  cell: number;
  gridId: GridId;
  rule: GridCellRule | null;
  onClose: () => void;
}

export function DialogHeader({ cell, gridId, rule, onClose }: DialogHeaderProps) {
  return (
    <div className="flex items-center justify-between p-3 border-b border-roman-stone-dark/40">
      <div>
        <span className="text-roman-gold text-sm font-semibold">Parcela: {cell}</span>
        {gridId === "city" && (
          <span className="ml-2 text-roman-stone/40 text-xs">centrum</span>
        )}
        {rule && (
          <span className="ml-2 text-roman-stone/50 text-xs">
            {rule.allowedBuildings?.length
              ? rule.allowedBuildings.map((k) => getBuildingConfig(k)?.name ?? k).join(", ")
              : rule.allowedCategories?.map((c) => CATEGORY_LABELS[c] ?? c).join(", ")}
          </span>
        )}
      </div>
      <button
        onClick={onClose}
        className="text-roman-stone/50 hover:text-roman-stone/80 text-lg leading-none transition-colors"
      >
        ×
      </button>
    </div>
  );
}
