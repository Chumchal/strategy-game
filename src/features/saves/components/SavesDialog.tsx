"use client";

import { useState } from "react";
import { Modal } from "@/shared/ui/Modal";
import { useSaves } from "../hooks/useSaves";
import { SaveSlotCard } from "./SaveSlotCard";
import type { SaveSlotId } from "../types";
import { SAVE_SLOT_IDS } from "../config/savesConfig";

interface SavesDialogProps {
  hasActiveGame: boolean;
  onClose: () => void;
  onSave: (slotId: SaveSlotId) => boolean;
  onLoad: (slotId: SaveSlotId) => void;
  onDelete: (slotId: SaveSlotId) => void;
}

export function SavesDialog({
  hasActiveGame,
  onClose,
  onSave,
  onLoad,
  onDelete,
}: SavesDialogProps) {
  const { slots, refresh } = useSaves();
  const [saveFailed, setSaveFailed] = useState(false);

  function handleSave(id: SaveSlotId) {
    setSaveFailed(!onSave(id));
    refresh();
  }

  function handleDelete(id: SaveSlotId) {
    onDelete(id);
    setSaveFailed(false);
    refresh();
  }

  return (
    <Modal title="Uložené hry" maxWidthClass="max-w-md" onClose={onClose}>
      <div className="space-y-3 p-4">
        {saveFailed && (
          <p role="alert" className="border border-red-900/60 bg-red-950/40 p-3 text-sm text-red-300">
            Hru se nepodařilo uložit, úložiště prohlížeče je plné nebo blokované. Uvolni místo
            smazáním jiného slotu.
          </p>
        )}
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
    </Modal>
  );
}
