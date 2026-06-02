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
    <div className="border-roman-stone-dark/40 flex items-center justify-between border-b p-3">
      <div>
        <span className="text-roman-gold text-lg font-semibold">Parcela: {cell}</span>
        {gridId === "city" && <span className="text-roman-stone/40 ml-2 text-xs">centrum</span>}
        {rule && (
          <span className="text-roman-stone/50 ml-2 text-xs">
            {rule.allowedBuildings?.length
              ? rule.allowedBuildings.map((k) => getBuildingConfig(k)?.name ?? k).join(", ")
              : rule.allowedCategories?.map((c) => CATEGORY_LABELS[c] ?? c).join(", ")}
          </span>
        )}
      </div>
      <button
        onClick={onClose}
        className="text-roman-stone/50 hover:text-roman-stone/80 text-3xl leading-none transition-colors"
      >
        ×
      </button>
    </div>
  );
}
