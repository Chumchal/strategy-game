"use client";

import { useEffect } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { useLocalStorage } from "@/core/hooks/useLocalStorage";
import { BuildingsCardPanel } from "@/features/buildings/components/card/BuildingsCardPanel";
import { BuildingsGridPanel } from "@/features/buildings/components/grid/BuildingsGridPanel";
import { BuildingsViewToggle } from "@/features/buildings/components/BuildingsViewToggle";
import { CityGridPanel } from "@/features/cityCenter/components/CityGridPanel";
import { GridToggle } from "@/features/settlements/components/GridToggle";
import type { GridView } from "@/features/settlements/components/GridToggle";
import { SettlementPanel } from "@/features/settlements/components/SettlementPanel";
import { SettlementNameEditor } from "@/features/settlements/components/SettlementNameEditor";
import { AGE_ORDER } from "@/core/types/game";

const CITY_CENTER_MIN_AGE_IDX = AGE_ORDER.indexOf("Město");

export function SettlementDetail() {
  const { gameState, selectedSettlement } = useGame();
  const [viewMode, setViewMode] = useLocalStorage<"cards" | "grid">("buildings-view-mode", "cards");
  const [gridView, setGridView] = useLocalStorage<GridView>("grid-view-mode", "main");

  const hasCityCenter =
    selectedSettlement !== null &&
    AGE_ORDER.indexOf(selectedSettlement.age) >= CITY_CENTER_MIN_AGE_IDX;

  // Reset na hlavní mřížku pokud sídlo nemá centrum
  useEffect(() => {
    if (!hasCityCenter && gridView === "city") {
      setGridView("main");
    }
  }, [hasCityCenter, gridView, setGridView]);

  if (!gameState || !selectedSettlement) {
    return (
      <div className="flex-1 flex items-center justify-center text-roman-stone/40 text-sm">
        Vyberte sídlo
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Záhlaví – název sídla a chipy */}
      <div className="px-6 pt-2 pb-2 shrink-0 flex gap-6 items-center border-b border-roman-stone-dark/40">
        <div>
          <SettlementNameEditor
            key={selectedSettlement.id}
            settlementId={selectedSettlement.id}
            name={selectedSettlement.name}
            age={selectedSettlement.age}
          />
          <div className="flex items-center gap-2 mt-0.5">
            {/* Přepínač zobrazení */}
            <BuildingsViewToggle value={viewMode} onChange={setViewMode} />
            {/* Přepínač mřížky – pouze v grid módu a od věku Město */}
            {viewMode === "grid" && hasCityCenter && (
              <GridToggle value={gridView} onChange={setGridView} />
            )}
          </div>
        </div>
        <SettlementPanel />
      </div>
      {/* Budovy – scrollovatelná oblast */}
      <div className="flex-1 overflow-y-auto px-0 pt-0 pb-0 [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: "none" }}>
        {viewMode === "cards" && <BuildingsCardPanel settlementId={selectedSettlement.id} />}
        {viewMode === "grid" && gridView === "main" && <BuildingsGridPanel settlementId={selectedSettlement.id} />}
        {viewMode === "grid" && gridView === "city" && hasCityCenter && <CityGridPanel settlementId={selectedSettlement.id} />}
      </div>
    </div>
  );
}
