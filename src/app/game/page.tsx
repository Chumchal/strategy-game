"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "@/core/contexts/GameContext";
import { useResourceProduction } from "@/features/resources/hooks/useResourceProduction";
import { useConstructionQueue } from "@/features/construction/hooks/useConstructionQueue";
import { useQuestProgress } from "@/features/quests/hooks/useQuestProgress";
import { useOperatingCosts } from "@/features/operatingCosts";
import { useDebtDrain } from "@/features/trading";
import { GameHeader } from "@/shared/layout/GameHeader";
import { PlayerSidebar } from "@/shared/layout/PlayerSidebar";
import { SettlementDetail } from "@/features/settlements/components/SettlementDetail";
import { EventLogPanel } from "@/features/events/components/EventLogPanel";
import { QuestPanel } from "@/features/quests/components/QuestPanel";
import { BuildPlacementProvider } from "@/features/buildings/contexts/BuildPlacementContext";

export default function GamePage() {
  const { gameState, hasActiveGame } = useGame();
  const router = useRouter();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);

  useResourceProduction();
  useConstructionQueue();
  useQuestProgress();
  useOperatingCosts();
  useDebtDrain();

  useEffect(() => {
    if (mounted && !hasActiveGame) {
      router.replace("/");
    }
  }, [mounted, hasActiveGame, router]);

  if (!mounted || !gameState) {
    return null;
  }

  return (
    <BuildPlacementProvider>
      <div className="flex flex-col h-screen overflow-hidden">
        <GameHeader playerName={gameState.playerName} age={gameState.age} />
        <div className="flex flex-1 overflow-hidden">
          <PlayerSidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <SettlementDetail />
          </div>
        </div>
      </div>
      <EventLogPanel />
      <QuestPanel />
    </BuildPlacementProvider>
  );
}
