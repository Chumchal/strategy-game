"use client";

import type { ActiveCategoryFilter } from "../types";
import type { BuildingCategory } from "@/features/buildings/utils/buildingUtils";
import { CATEGORY_FILTER_ACTIVE } from "../constants";

const FILTERS: { value: ActiveCategoryFilter; label: string }[] = [
  { value: "all", label: "Vše" },
  { value: "food", label: "Jídlo" },
  { value: "production", label: "Výroba" },
  { value: "housing", label: "Bydlení" },
  { value: "public", label: "Veřejné" },
];

interface CategoryFilterProps {
  active: ActiveCategoryFilter;
  onChange: (value: ActiveCategoryFilter) => void;
}

export function CategoryFilter({ active, onChange }: CategoryFilterProps) {
  return (
    <div className="flex items-center gap-2 px-6 py-2 bg-roman-dark border-b border-roman-stone-dark/40 shrink-0">
      <span className="text-xs text-roman-stone-dark uppercase tracking-wider mr-1">
        Kategorie:
      </span>
      {FILTERS.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => onChange(value)}
          className={`px-3 py-1 text-xs font-medium border transition-colors ${
            active === value
              ? value === "all"
                ? "border-roman-gold bg-roman-gold/20 text-roman-gold"
                : CATEGORY_FILTER_ACTIVE[value as BuildingCategory]
              : "border-roman-stone-dark/40 text-roman-stone/50 hover:border-roman-stone-dark hover:text-roman-stone/80"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
