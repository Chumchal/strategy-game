"use client";

import { useEffect } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { useLocalStorage } from "@/core/hooks/useLocalStorage";
import { BuildingsCardPanel } from "@/features/buildings/components/card/BuildingsCardPanel";
import { BuildingsGridPanel } from "@/features/buildings/components/grid/BuildingsGridPanel";
import { BuildingsViewToggle } from "@/features/buildings/components/BuildingsViewToggle";
import { CityEventBanner } from "@/features/cityEvents";
import { ThreatBanner } from "@/features/military";
import { CityGridPanel } from "@/features/cityCenter/components/CityGridPanel";
import { GridToggle } from "@/features/settlements/components/GridToggle";
import type { GridView } from "@/features/settlements/components/GridToggle";
import { SettlementPanel } from "@/features/settlements/components/SettlementPanel";
import { SettlementNameEditor } from "@/features/settlements/components/SettlementNameEditor";

export function SettlementDetail() {
  const { gameState, selectedSettlement } = useGame();
  const [viewMode, setViewMode] = useLocalStorage<"cards" | "grid">("buildings-view-mode", "cards");
  const [gridView, setGridView] = useLocalStorage<GridView>("grid-view-mode", "main");

  const hasCityCenter =
    selectedSettlement !== null &&
    selectedSettlement.buildings.some((b) => b.buildingKey === "cityCenter");

  // Reset na hlavní mřížku pokud sídlo nemá centrum
  useEffect(() => {
    if (!hasCityCenter && gridView === "city") {
      setGridView("main");
    }
  }, [hasCityCenter, gridView, setGridView]);

  if (!gameState || !selectedSettlement) {
    return (
      <div className="text-roman-stone/40 flex flex-1 items-center justify-center text-sm">
        Vyberte sídlo
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Záhlaví – název sídla a chipy */}
      <div className="border-roman-stone-dark/40 flex shrink-0 items-center gap-6 border-b px-6 pt-2 pb-2">
        <div>
          <SettlementNameEditor
            key={selectedSettlement.id}
            settlementId={selectedSettlement.id}
            name={selectedSettlement.name}
            age={selectedSettlement.age}
          />
          <div className="mt-0.5 flex items-center gap-2">
            {/* Přepínač zobrazení Karty/Mřížka */}
            <BuildingsViewToggle value={viewMode} onChange={setViewMode} />
          </div>
        </div>
        {/* Přepínač mřížky – pouze v grid módu a od věku Město */}
        {viewMode === "grid" && hasCityCenter && (
          <GridToggle value={gridView} onChange={setGridView} />
        )}
        <SettlementPanel />
      </div>
      <ThreatBanner settlement={selectedSettlement} />
      <CityEventBanner />
      {/* Budovy – scrollovatelná oblast */}
      <div
        className="flex-1 overflow-y-auto px-0 pt-0 pb-0 [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: "none" }}
      >
        {viewMode === "cards" && <BuildingsCardPanel settlementId={selectedSettlement.id} />}
        {viewMode === "grid" && gridView === "main" && (
          <BuildingsGridPanel key={selectedSettlement.id} settlementId={selectedSettlement.id} />
        )}
        {viewMode === "grid" && gridView === "city" && hasCityCenter && (
          <CityGridPanel key={selectedSettlement.id} settlementId={selectedSettlement.id} />
        )}
      </div>
    </div>
  );
}
