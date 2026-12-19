"use client";

import { createPortal } from "react-dom";
import { useSaves } from "../hooks/useSaves";
import { SaveSlotCard } from "./SaveSlotCard";
import type { SaveSlotId } from "../types";
import { SAVE_SLOT_IDS } from "../config/savesConfig";

interface SavesDialogProps {
  hasActiveGame: boolean;
  onClose: () => void;
  onSave: (slotId: SaveSlotId) => void;
  onLoad: (slotId: SaveSlotId) => void;
  onDelete: (slotId: SaveSlotId) => void;
}

export function SavesDialog({ hasActiveGame, onClose, onSave, onLoad, onDelete }: SavesDialogProps) {
  const { slots, refresh } = useSaves();

  function handleSave(id: SaveSlotId) {
    onSave(id);
    refresh();
  }

  function handleDelete(id: SaveSlotId) {
    onDelete(id);
    refresh();
  }

  const content = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
      onClick={onClose}
    >
      <div
        className="bg-roman-dark-lighter border-roman-stone-dark mx-4 w-full max-w-md border-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hlavička */}
        <div className="border-roman-stone-dark/60 flex items-center justify-between border-b px-4 py-3">
          <h2 className="text-roman-gold text-sm font-semibold tracking-wider uppercase">
            Uložené hry
          </h2>
          <button
            onClick={onClose}
            className="text-roman-stone/50 hover:text-roman-stone text-lg leading-none transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Sloty */}
        <div className="p-4 space-y-3">
          {SAVE_SLOT_IDS.map((id) => (
            <SaveSlotCard
              key={id}
              slotId={id}
              slot={slots[id - 1] ?? null}
              hasActiveGame={hasActiveGame}
              onSave={handleSave}
              onLoad={onLoad}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
