"use client";

import { useRef } from "react";

export interface TabItem<T extends string> {
  id: T;
  label: string;
}

interface TabsProps<T extends string> {
  // Popis skupiny záložek pro čtečky
  label: string;
  tabs: TabItem<T>[];
  active: T;
  onChange: (id: T) => void;
  // Obsah aktivní záložky
  children: React.ReactNode;
}

// Záložky s obsahem pevné výšky; šipkami vlevo a vpravo se mezi nimi přechází
export function Tabs<T extends string>({ label, tabs, active, onChange, children }: TabsProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const index = tabs.findIndex((t) => t.id === active);
    const next = (index + step + tabs.length) % tabs.length;
    onChange(tabs[next].id);
    listRef.current?.querySelectorAll("button")[next]?.focus();
  };

  return (
    <>
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        onKeyDown={handleKeyDown}
        className="border-roman-stone-dark/60 flex border-b px-2"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={tab.id === active}
            tabIndex={tab.id === active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            className={`-mb-px border-b-2 px-4 py-2.5 text-sm transition-colors ${
              tab.id === active
                ? "border-roman-gold text-roman-gold font-semibold"
                : "text-roman-stone/60 hover:text-roman-stone border-transparent"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {/* Klíč vrátí po přepnutí záložky posun obsahu na začátek */}
      <div
        key={active}
        role="tabpanel"
        aria-label={tabs.find((t) => t.id === active)?.label}
        className="h-[min(70vh,38rem)] overflow-y-auto p-4"
      >
        {children}
      </div>
    </>
  );
}
