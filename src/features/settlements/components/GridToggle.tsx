"use client";

import { House, Landmark } from "lucide-react";

export type GridView = "main" | "city";

interface GridToggleProps {
  value: GridView;
  onChange: (v: GridView) => void;
}

export function GridToggle({ value, onChange }: GridToggleProps) {
  const isMain = value === "main";
  return (
    <button
      title={isMain ? "Zobrazit centrum" : "Zobrazit předměstí"}
      onClick={() => onChange(isMain ? "city" : "main")}
      className="bg-roman-dark-lighter border-roman-stone-dark/40 hover:border-roman-gold/25 my-0.5 flex items-center gap-2 self-stretch rounded-lg border px-3 transition-colors"
    >
      {isMain ? <Landmark /> : <House />}
      {/* <span className="text-roman-stone/80 text-xs">{isMain ? "Centrum" : "Předměstí"}</span> */}
    </button>
  );
}
