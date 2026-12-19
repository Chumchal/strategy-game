"use client";

import { useState } from "react";
import type { SaveSlot, SaveSlotId } from "../types";
import { formatSavedAt } from "../utils/savesUtils";

const PLAYER_AGE_LABELS: Record<string, string> = {
  Tribun: "Tribun",
  Prétor: "Prétor",
  Konzul: "Konzul",
  Prokonzul: "Prokonzul",
  Imperátor: "Imperátor",
};

interface SaveSlotCardProps {
  slotId: SaveSlotId;
  slot: SaveSlot | null;
  hasActiveGame: boolean;
  onSave: (id: SaveSlotId) => void;
  onLoad: (id: SaveSlotId) => void;
  onDelete: (id: SaveSlotId) => void;
}

export function SaveSlotCard({ slotId, slot, hasActiveGame, onSave, onLoad, onDelete }: SaveSlotCardProps) {
  const [confirm, setConfirm] = useState<"overwrite" | "delete" | null>(null);

  function handleSave() {
    if (slot) {
      setConfirm("overwrite");
    } else {
      onSave(slotId);
    }
  }

  function handleDelete() {
    setConfirm("delete");
  }

  function handleConfirm() {
    if (confirm === "overwrite") {
      onSave(slotId);
    } else if (confirm === "delete") {
      onDelete(slotId);
    }
    setConfirm(null);
  }

  return (
    <div className="border border-roman-stone-dark/40 bg-roman-dark/40 p-4 flex flex-col gap-3">
      {/* Hlavička slotu */}
      <div className="flex items-center justify-between">
        <span className="text-roman-stone/50 text-xs font-medium tracking-wider uppercase">
          Slot {slotId}
        </span>
        {slot && (
          <span className="text-roman-stone/30 text-xs">
            {formatSavedAt(slot.metadata.savedAt)}
          </span>
        )}
      </div>

      {/* Obsah */}
      {slot ? (
        <div className="space-y-1">
          <div className="text-roman-gold text-sm font-semibold">{slot.metadata.playerName}</div>
          <div className="text-roman-stone/60 text-xs flex gap-3">
            <span>{PLAYER_AGE_LABELS[slot.metadata.age] ?? slot.metadata.age}</span>
            <span>·</span>
            <span>{slot.metadata.settlementsCount} {slot.metadata.settlementsCount === 1 ? "sídlo" : slot.metadata.settlementsCount < 5 ? "sídla" : "sídel"}</span>
          </div>
        </div>
      ) : (
        <div className="text-roman-stone/30 text-sm italic">Prázdný slot</div>
      )}

      {/* Potvrzovací prompt */}
      {confirm && (
        <div className="border border-roman-stone-dark/30 bg-roman-dark/60 p-3 text-center space-y-2">
          <p className="text-roman-stone text-xs">
            {confirm === "overwrite"
              ? "Přepsat toto uložení?"
              : "Smazat toto uložení?"}
          </p>
          <div className="flex gap-2 justify-center">
            <button
              onClick={handleConfirm}
              className="px-3 py-1 text-xs border border-roman-gold/40 text-roman-gold hover:bg-roman-gold/10 transition-colors"
            >
              Ano
            </button>
            <button
              onClick={() => setConfirm(null)}
              className="px-3 py-1 text-xs border border-roman-stone-dark/40 text-roman-stone/60 hover:bg-roman-stone-dark/20 transition-colors"
            >
              Zrušit
            </button>
          </div>
        </div>
      )}

      {/* Tlačítka */}
      {!confirm && (
        <div className="flex gap-2">
          <button
            onClick={() => onLoad(slotId)}
            disabled={!slot}
            className="flex-1 py-1.5 text-xs font-medium border border-roman-gold/40 text-roman-gold hover:bg-roman-gold/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Načíst
          </button>
          <button
            onClick={handleSave}
            disabled={!hasActiveGame}
            className="flex-1 py-1.5 text-xs font-medium border border-roman-stone-dark/50 text-roman-stone/70 hover:bg-roman-stone-dark/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Uložit
          </button>
          {slot && (
            <button
              onClick={handleDelete}
              className="py-1.5 px-3 text-xs border border-red-900/40 text-red-400/70 hover:bg-red-950/30 transition-colors"
            >
              ✕
            </button>
          )}
        </div>
      )}
    </div>
  );
}
