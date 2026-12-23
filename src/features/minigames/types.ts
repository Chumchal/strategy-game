import type { ComponentType } from "react";
import type { Age, ResourceAmounts, ResourceKey } from "@/core/types/game";

// Identifikátory miniher; nová hra přidá své id sem, do registry.ts a do minigamesConfig.ts
export type MinigameId = "terniLapilli" | "tali" | "duodecimScripta" | "latrunculi";

// Výsledek partie z pohledu hráče; jediné, co minihra předává hlavní hře
export type MinigameOutcome = "win" | "loss" | "draw";

// Props desky minihry: deska o hlavní hře nic neví, jen na konci ohlásí výsledek
export interface MinigameBoardProps {
  onFinish: (outcome: MinigameOutcome) => void;
}

// Popis minihry pro stránku miniher (texty a komponenta desky)
export interface MinigameDefinition {
  id: MinigameId;
  name: string;
  // Historický předobraz hry
  origin: string;
  description: string;
  rules: string[];
  Board: ComponentType<MinigameBoardProps>;
}

// Sázka před partií: surovina, rozsah a násobek vyplacený při výhře
export interface MinigameStakeRules {
  resource: ResourceKey;
  min: number;
  max: number;
  winMultiplier: number;
}

// Pravidla napojení minihry na hlavní hru (dostupnost, cooldown, odměny, sázka)
export interface MinigameRules {
  minAge: Age;
  cooldownSeconds: number;
  reward: {
    win: ResourceAmounts;
    draw: ResourceAmounts;
  };
  stake: MinigameStakeRules;
}

// Přehled minihry pro vybrané sídlo
export interface MinigameStatus {
  definition: MinigameDefinition;
  rules: MinigameRules;
  unlocked: boolean;
  cooldownRemaining: number;
}
