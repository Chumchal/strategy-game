"use client";

import { useRef, useEffect, useState, useCallback, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface CollapsiblePanelProps {
  icon: ReactNode;
  title: string;
  badge?: ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export function CollapsiblePanel({ icon, title, badge, isOpen, onToggle, children }: CollapsiblePanelProps) {
  const chipRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelStyle, setPanelStyle] = useState<{ top: number; right: number }>({ top: 0, right: 0 });

  useEffect(() => {
    if (isOpen && chipRef.current) {
      const rect = chipRef.current.getBoundingClientRect();
      setPanelStyle({
        top: rect.top,
        right: window.innerWidth - rect.left + 8,
      });
    }
  }, [isOpen]);

  // Zavření kliknutím mimo chip i mimo rozbalený panel
  const handleOutsideClick = useCallback((e: MouseEvent) => {
    if (
      chipRef.current?.contains(e.target as Node) ||
      panelRef.current?.contains(e.target as Node)
    ) return;
    onToggle();
  }, [onToggle]);

  useEffect(() => {
    if (!isOpen) return;
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen, handleOutsideClick]);

  return (
    <div>
      <button
        ref={chipRef}
        onClick={onToggle}
        title={title}
        className={`flex items-center gap-2 px-3 h-9 rounded-lg transition-colors w-40 border ${
          isOpen
            ? "bg-roman-dark-lighter border-roman-gold/40"
            : "bg-roman-dark-lighter border-roman-stone-dark/40 hover:border-roman-gold/25 hover:bg-roman-dark-lighter"
        }`}
      >
        <span className="text-roman-stone/60 w-4 h-4 flex-0 flex items-center justify-center">{icon}</span>
        <span className="text-roman-stone/80 text-xs flex-1 text-left truncate">{title}</span>
        {badge && <span className="text-xs flex-0">{badge}</span>}
      </button>

      {isOpen && typeof document !== "undefined" && createPortal(
        <div
          ref={panelRef}
          className="fixed z-50 w-64 bg-roman-dark-lighter border border-roman-gold/15 rounded-lg shadow-2xl shadow-black/60 p-3"
          style={{ top: panelStyle.top, right: panelStyle.right }}
        >
          {children}
        </div>,
        document.body
      )}
    </div>
  );
}
