"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "@/core/contexts/GameContext";
import { useConstructionQueue } from "@/features/construction/hooks/useConstructionQueue";
import { useOperatingCosts } from "@/features/operatingCosts";
import { useQuestProgress } from "@/features/quests/hooks/useQuestProgress";
import { useResourceProduction } from "@/features/resources/hooks/useResourceProduction";
import { useSatisfaction } from "@/features/satisfaction/hooks/useSatisfaction";
import { useDebtDrain } from "@/features/trading";

/**
 * Spustí všechny herní smyčky a bez rozehrané hry přesměruje do hlavního menu. Volá ji každá
 * stránka, na které má ekonomika běžet (hra, minihry); v jednu chvíli je aktivní jen jedna.
 * @returns {boolean} - true, když je stránka připojená a hra načtená, takže lze vykreslovat.
 */
export function useGameLoops(): boolean {
  const { gameState, hasActiveGame } = useGame();
  const router = useRouter();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useResourceProduction();
  useConstructionQueue();
  useQuestProgress();
  useOperatingCosts();
  useDebtDrain();
  useSatisfaction();

  useEffect(() => {
    if (mounted && !hasActiveGame) {
      router.replace("/");
    }
  }, [mounted, hasActiveGame, router]);

  return mounted && gameState !== null;
}
