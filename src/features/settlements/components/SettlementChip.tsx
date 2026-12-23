"use client";

import { useRef } from "react";

export const AgeIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" className="h-5 w-5 shrink-0">
    <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1ZM2 8a6 6 0 1 1 12 0A6 6 0 0 1 2 8Z" />
    <path d="M8 4a.75.75 0 0 1 .75.75v3l1.75 1.75a.75.75 0 1 1-1.06 1.06l-2-2A.75.75 0 0 1 7.25 8V4.75A.75.75 0 0 1 8 4Z" />
  </svg>
);

export const PopIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" className="h-5 w-5 shrink-0">
    <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.5 13.5a4.5 4.5 0 0 1 9 0 .75.75 0 0 1-.75.75h-7.5a.75.75 0 0 1-.75-.75Z" />
  </svg>
);

export const ProdIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" className="h-5 w-5 shrink-0">
    <path d="M3 3.5A1.5 1.5 0 0 1 4.5 2h7A1.5 1.5 0 0 1 13 3.5v9a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 3 12.5v-9ZM4.5 3.5v9h7v-9h-7ZM6 6.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5A.75.75 0 0 1 6 6.25ZM6 8.75a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5A.75.75 0 0 1 6 8.75Z" />
  </svg>
);

export const SatisfactionIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" className="h-5 w-5 shrink-0">
    <circle cx="8" cy="8" r="6.25" strokeWidth="1.25" />
    <path d="M5.25 9.5a3.25 3.25 0 0 0 5.5 0" strokeWidth="1.25" strokeLinecap="round" />
    <path d="M6 6.25v.01M10 6.25v.01" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

// Tlačítko s přehledem, které rozbalí detailní panel pod sebou
export function SettlementChip({
  icon,
  label,
  badge,
  subline,
  isOpen,
  onToggle,
}: {
  icon: React.ReactNode;
  label: string;
  badge?: React.ReactNode;
  subline?: React.ReactNode;
  isOpen: boolean;
  onToggle: (rect: DOMRect) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <button
      ref={ref}
      onClick={() => ref.current && onToggle(ref.current.getBoundingClientRect())}
      title={label}
      className={`flex min-h-8 items-center gap-2 rounded-lg border px-3 py-1.5 transition-colors ${
        isOpen
          ? "bg-roman-dark-lighter border-roman-gold/40"
          : "bg-roman-dark-lighter border-roman-stone-dark/40 hover:border-roman-gold/25"
      }`}
    >
      <span className="text-roman-stone/60 flex items-center justify-center">{icon}</span>
      <span className="flex flex-col gap-0.5">
        <span className="flex items-center gap-2">
          <span className="text-roman-stone/80 text-xs">{label}</span>
          {badge && <span className="text-xs">{badge}</span>}
        </span>
        {subline && (
          <span className="text-roman-stone/40 text-xs whitespace-nowrap">{subline}</span>
        )}
      </span>
    </button>
  );
}
