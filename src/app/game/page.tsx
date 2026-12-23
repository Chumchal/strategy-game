"use client";

import { useGame } from "@/core/contexts/GameContext";
import { useGameLoops } from "@/core/hooks/useGameLoops";
import { GameHeader } from "@/shared/layout/GameHeader";
import { PlayerSidebar } from "@/shared/layout/PlayerSidebar";
import { SettlementDetail } from "@/features/settlements/components/SettlementDetail";
import { BuildPlacementProvider } from "@/features/buildings/contexts/BuildPlacementContext";

export default function GamePage() {
  const { gameState } = useGame();
  const ready = useGameLoops();

  if (!ready || !gameState) {
    return null;
  }

  return (
    <BuildPlacementProvider>
      <div className="flex h-screen flex-col overflow-hidden">
        <GameHeader playerName={gameState.playerName} age={gameState.age} />
        <div className="flex flex-1 overflow-hidden">
          <PlayerSidebar />
          <div className="flex flex-1 flex-col overflow-hidden">
            <SettlementDetail />
          </div>
        </div>
      </div>
    </BuildPlacementProvider>
  );
}
