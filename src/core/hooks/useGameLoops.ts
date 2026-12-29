"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "@/core/contexts/GameContext";
import { useCityEvents } from "@/features/cityEvents";
import { useConstructionQueue } from "@/features/construction/hooks/useConstructionQueue";
import { useExploration } from "@/features/exploration/hooks/useExploration";
import { useRoadConstruction } from "@/features/map/hooks/useRoadConstruction";
import { useMilitary } from "@/features/military/hooks/useMilitary";
import { useOperatingCosts } from "@/features/operatingCosts";
import { useQuestProgress } from "@/features/quests/hooks/useQuestProgress";
import { useResourceProduction } from "@/features/resources/hooks/useResourceProduction";
import { useSatisfaction } from "@/features/satisfaction/hooks/useSatisfaction";
import { useArchitect, useStewards } from "@/features/townHall";
import { useDebtDrain } from "@/features/trading";
import { useVicusConstruction } from "@/features/vici/hooks/useVicusConstruction";

/**
 * Spustí všechny herní smyčky a bez rozehrané hry přesměruje do hlavního menu. Volá ji každá
 * stránka, na které má ekonomika běžet (hra, minihry); v jednu chvíli je aktivní jen jedna.
 * @param {boolean} pauseThreats - Nové útoky na sídla ani městské události nezačnou (stránka miniher).
 * @returns {boolean} - true, když je stránka připojená a hra načtená, takže lze vykreslovat.
 */
export function useGameLoops(pauseThreats = false): boolean {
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
  useMilitary(pauseThreats);
  useRoadConstruction();
  useVicusConstruction();
  useExploration();
  useCityEvents(pauseThreats);
  useStewards();
  useArchitect();

  useEffect(() => {
    if (mounted && !hasActiveGame) {
      router.replace("/");
    }
  }, [mounted, hasActiveGame, router]);

  return mounted && gameState !== null;
}
