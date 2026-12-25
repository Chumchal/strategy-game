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
  { value: "military", label: "Vojenství" },
];

interface CategoryFilterProps {
  active: ActiveCategoryFilter;
  onChange: (value: ActiveCategoryFilter) => void;
}

export function CategoryFilter({ active, onChange }: CategoryFilterProps) {
  return (
    <div className="bg-roman-dark border-roman-stone-dark/40 flex shrink-0 items-center gap-2 border-b px-6 py-2">
      <span className="text-roman-stone-dark mr-1 text-xs tracking-wider uppercase">
        Kategorie:
      </span>
      {FILTERS.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => onChange(value)}
          className={`border px-3 py-1 text-xs font-medium transition-colors ${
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
