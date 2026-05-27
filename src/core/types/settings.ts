export type GameSpeed = 1 | 2 | 3;

export type Theme = "dark" | "light";

export interface GameSettings {
  gameSpeed: GameSpeed;
  musicVolume: number;
  sfxVolume: number;
  fullscreen: boolean;
  theme: Theme;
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
};

export const DEFAULT_PLAYER: PlayerProfile = {
  name: "",
};
