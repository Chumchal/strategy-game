"use client";

import { createPortal } from "react-dom";

interface ModalProps {
  title: string;
  subtitle?: string;
  // Tailwind třída maximální šířky, např. "max-w-md"
  maxWidthClass: string;
  onClose: () => void;
  children: React.ReactNode;
}

// Modální okno s hlavičkou; zavře se křížkem nebo kliknutím mimo okno
export function Modal({ title, subtitle, maxWidthClass, onClose, children }: ModalProps) {
  const heading = (
    <h2 className="text-roman-gold text-sm font-semibold tracking-wider uppercase">{title}</h2>
  );

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
      onClick={onClose}
    >
      <div
        className={`bg-roman-dark-lighter border-roman-stone-dark mx-4 w-full border-2 ${maxWidthClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-roman-stone-dark/60 flex items-center justify-between border-b px-4 py-3">
          {subtitle ? (
            <div>
              {heading}
              <p className="text-roman-stone/50 mt-0.5 text-xs">{subtitle}</p>
            </div>
          ) : (
            heading
          )}
          <button
            onClick={onClose}
            className="text-roman-stone/50 hover:text-roman-stone text-lg leading-none transition-colors"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}
