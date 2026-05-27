"use client";

import { SettingsProvider } from "@/core/contexts/SettingsContext";
import { GameProvider } from "@/core/contexts/GameContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SettingsProvider>
      <GameProvider>{children}</GameProvider>
    </SettingsProvider>
  );
}
