import type { GameState } from "@/core/types/game";
import { SAVE_KEY_PREFIX, CURRENT_SAVE_VERSION, SAVE_SLOT_IDS } from "../config/savesConfig";
import type { SaveSlot, SaveSlotId } from "../types";

export function getSaveSlot(id: SaveSlotId): SaveSlot | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(`${SAVE_KEY_PREFIX}${id}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SaveSlot;
  } catch {
    return null;
  }
}

// Vrací false, když je úložiště plné nebo blokované; předchozí obsah slotu pak zůstává
export function writeSaveSlot(id: SaveSlotId, slot: SaveSlot): boolean {
  try {
    localStorage.setItem(`${SAVE_KEY_PREFIX}${id}`, JSON.stringify(slot));
    return true;
  } catch {
    return false;
  }
}

export function deleteSaveSlot(id: SaveSlotId): void {
  localStorage.removeItem(`${SAVE_KEY_PREFIX}${id}`);
}

export function getAllSaveSlots(): (SaveSlot | null)[] {
  return SAVE_SLOT_IDS.map((id) => getSaveSlot(id));
}

export function buildSaveSlot(gameState: GameState): SaveSlot {
  return {
    version: CURRENT_SAVE_VERSION,
    metadata: {
      playerName: gameState.playerName,
      age: gameState.age,
      settlementsCount: gameState.settlements.length,
      createdAt: gameState.createdAt,
      savedAt: new Date().toISOString(),
    },
    state: gameState,
  };
}

export function migrateSlot(raw: SaveSlot): SaveSlot {
  const slot = { ...raw };
  // verze 1 → budoucí verze: přidat migrace zde
  return slot;
}

export function formatSavedAt(isoString: string): string {
  return new Date(isoString).toLocaleString("cs-CZ", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
