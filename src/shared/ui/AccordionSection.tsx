"use client";

import { useState } from "react";

interface AccordionSectionProps {
  title: string;
  // Skrytá sekce se nevykreslí, ale pamatuje si, zda byla rozbalená
  isHidden?: boolean;
  children: React.ReactNode;
}

// Sbalitelná sekce postranního panelu, ve výchozím stavu rozbalená
export function AccordionSection({ title, isHidden = false, children }: AccordionSectionProps) {
  const [isOpen, setIsOpen] = useState(true);

  if (isHidden) return null;

  return (
    <div className="border-roman-stone-dark/40 border-b">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="text-roman-stone hover:bg-roman-stone/5 flex w-full items-center justify-between px-4 py-3 text-xs tracking-wider uppercase transition-colors"
      >
        <span>{title}</span>
        <span className="text-roman-stone/50">{isOpen ? "▾" : "▸"}</span>
      </button>
      {isOpen && children}
    </div>
  );
}
