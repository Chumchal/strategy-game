"use client";

import { Modal } from "@/shared/ui/Modal";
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

export function SavesDialog({
  hasActiveGame,
  onClose,
  onSave,
  onLoad,
  onDelete,
}: SavesDialogProps) {
  const { slots, refresh } = useSaves();

  function handleSave(id: SaveSlotId) {
    onSave(id);
    refresh();
  }

  function handleDelete(id: SaveSlotId) {
    onDelete(id);
    refresh();
  }

  return (
    <Modal title="Uložené hry" maxWidthClass="max-w-md" onClose={onClose}>
      <div className="space-y-3 p-4">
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
