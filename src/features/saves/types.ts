import type { GameState, PlayerAge } from "@/core/types/game";

export type SaveSlotId = 1 | 2 | 3;

export interface SaveMetadata {
  playerName: string;
  age: PlayerAge;
  settlementsCount: number;
  createdAt: string;
  savedAt: string;
}

export interface SaveSlot {
  version: number;
  metadata: SaveMetadata;
  state: GameState;
}
