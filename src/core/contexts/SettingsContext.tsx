"use client";

import { createContext, useContext, useCallback, useEffect } from "react";
import { useLocalStorage } from "@/core/hooks/useLocalStorage";
import type {
  GameSettings,
  PlayerProfile,
} from "@/core/types/settings";
import { DEFAULT_SETTINGS, DEFAULT_PLAYER } from "@/core/types/settings";

interface SettingsContextValue {
  settings: GameSettings;
  updateSettings: (patch: Partial<GameSettings>) => void;
  resetSettings: () => void;
  player: PlayerProfile;
  updatePlayer: (patch: Partial<PlayerProfile>) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useLocalStorage<GameSettings>(
    "roma-settings",
    DEFAULT_SETTINGS
  );
  const [player, setPlayer] = useLocalStorage<PlayerProfile>(
    "roma-player",
    DEFAULT_PLAYER
  );

  useEffect(() => {
    document.documentElement.classList.toggle("light", settings.theme === "light");
  }, [settings.theme]);

  const updateSettings = useCallback(
    (patch: Partial<GameSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
    },
    [setSettings]
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, [setSettings]);

  const updatePlayer = useCallback(
    (patch: Partial<PlayerProfile>) => {
      setPlayer((prev) => ({ ...prev, ...patch }));
    },
    [setPlayer]
  );

  return (
    <SettingsContext value={{ settings, updateSettings, resetSettings, player, updatePlayer }}>
      {children}
    </SettingsContext>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useSettings must be used within SettingsProvider");
  }
  return ctx;
}
