"use client";

import { SettingsProvider } from "@/core/contexts/SettingsContext";
import { GameProvider } from "@/core/contexts/GameContext";
import { SaveFailedBanner } from "@/features/saves/components/SaveFailedBanner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SettingsProvider>
      <GameProvider>
        {children}
        <SaveFailedBanner />
      </GameProvider>
    </SettingsProvider>
  );
}
