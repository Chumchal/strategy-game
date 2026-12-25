export type GameSpeed = 1 | 2 | 3;

export type Theme = "dark" | "light";

// Četnost a síla útoků na sídla: vypnuté, omezené, normální, zvýšené
export type AttackLevel = "off" | "low" | "normal" | "high";

export interface GameSettings {
  gameSpeed: GameSpeed;
  musicVolume: number;
  sfxVolume: number;
  fullscreen: boolean;
  theme: Theme;
  // Úroveň útoků; ve starších nastaveních chybí (platí attacksDisabled, jinak normální)
  attackLevel?: AttackLevel;
  // Dřívější přepínač zastavení útoků; nahradil ho attackLevel
  attacksDisabled?: boolean;
  // Založená sídla lze na mapě přesouvat; ve starších nastaveních chybí (= nelze)
  settlementMovingEnabled?: boolean;
}

export interface PlayerProfile {
  name: string;
}

export const DEFAULT_SETTINGS: GameSettings = {
  gameSpeed: 1,
  musicVolume: 50,
  sfxVolume: 50,
  fullscreen: false,
  theme: "dark",
  attackLevel: "normal",
  settlementMovingEnabled: false,
};

export const DEFAULT_PLAYER: PlayerProfile = {
  name: "",
};
