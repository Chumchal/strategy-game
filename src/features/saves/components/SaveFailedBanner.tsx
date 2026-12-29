"use client";

import { useGame } from "@/core/contexts/GameContext";

// Upozornění, že se rozehraná hra neukládá; zmizí po prvním úspěšném zápisu
export function SaveFailedBanner() {
  const { saveFailed, hasActiveGame } = useGame();
  if (!saveFailed || !hasActiveGame) return null;

  return (
    <div
      role="alert"
      className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 border border-red-900/60 bg-red-950 px-4 py-2 text-sm text-red-300"
    >
      Hra se neukládá, úložiště prohlížeče je plné nebo blokované. Uvolni místo smazáním uložené hry
      v hlavním menu, jinak o postup po zavření stránky přijdeš.
    </div>
  );
}
