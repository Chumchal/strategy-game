"use client";

import { HEADER_HEIGHT, SIDEBAR_WIDTH } from "@/shared/constants/layout";

interface SidebarFlyoutProps {
  width: number;
  onClose: () => void;
  children: React.ReactNode;
}

// Panel vysunutý vedle postranního panelu
export function SidebarFlyout({ width, onClose, children }: SidebarFlyoutProps) {
  return (
    <>
      {/* Backdrop — nezakrývá sidebar, aby jeho tlačítka zůstala klikatelná */}
      <div
        className="fixed top-0 right-0 bottom-0 z-40"
        style={{ left: SIDEBAR_WIDTH }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="bg-roman-dark-lighter border-roman-stone-dark/40 fixed bottom-0 z-50 flex flex-col border-r shadow-2xl"
        style={{ left: SIDEBAR_WIDTH, width, top: HEADER_HEIGHT }}
      >
        {children}
      </div>
    </>
  );
}

// Hlavička informačních panelů (zprávy, úkoly)
export function SidebarFlyoutHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="border-roman-stone-dark/30 flex items-center justify-between border-b px-4 py-3">
      <h3 className="text-roman-stone text-xs tracking-wider uppercase">{title}</h3>
      <button
        onClick={onClose}
        className="text-roman-stone-dark hover:text-roman-stone text-base leading-none"
        aria-label="Zavřít"
      >
        ×
      </button>
    </div>
  );
}
