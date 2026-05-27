"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { useLocalStorage } from "@/core/hooks/useLocalStorage";
import {
  BUILDING_KEYS,
  getBuildingConfig,
  getBuildCost,
  canAfford,
  getMaxBuildingLevel,
  getMaxPerSettlement,
  checkBuildingRequires,
  checkSettlementBuildingRequires,
  getAvailableWorkers,
  hasEnoughWorkers,
} from "@/features/buildings/utils/buildingUtils";
import { useBuildPlacement } from "@/features/buildings/contexts/BuildPlacementContext";
import { isBuildingAllowedInGrid } from "@/features/grids/utils/gridCellUtils";
import type { ResourceKey, GridId } from "@/core/types/game";

const RESOURCE_LABELS: Record<ResourceKey, string> = {
  jidlo: "Jídlo", drevo: "Dřevo", kamen: "Kámen", zelezo: "Železo",
  stribro: "Stříbro", zlato: "Zlato", vliv: "Vliv",
};

function BuildingsContent() {
  const { gameState, selectedSettlement } = useGame();
  const { pendingBuildKey, setPendingBuildKey } = useBuildPlacement();
  const [gridView] = useLocalStorage<GridId>("grid-view-mode", "main");

  if (!gameState || !selectedSettlement) return null;

  const settlement = gameState.settlements.find((s) => s.id === selectedSettlement.id);
  if (!settlement) return null;

  const constructions = (gameState.constructions ?? []).filter(
    (c) => c.settlementId === settlement.id
  );
  const available = getAvailableWorkers(settlement);

  const availableKeys = BUILDING_KEYS.filter((key) => {
    const config = getBuildingConfig(key);
    if (!config) return false;
    if (getMaxBuildingLevel(config, settlement.age) === 0) return false;
    if (!checkBuildingRequires(config.requires, settlement.buildings)) return false;
    if (!checkSettlementBuildingRequires(config.settlementRequires, settlement.buildings)) return false;
    if (!isBuildingAllowedInGrid(key, gridView)) return false;
    const inProgress = constructions.filter((c) => c.buildingKey === key && c.type === "build").length;
    const count = settlement.buildings.filter((b) => b.buildingKey === key).length + inProgress;
    if (count >= getMaxPerSettlement(config, settlement.age)) return false;
    return true;
  });

  if (availableKeys.length === 0) {
    return (
      <div className="px-4 py-3 text-roman-stone/40 text-xs">
        Žádná budova k dispozici.
      </div>
    );
  }

  return (
    <div className="py-2 flex flex-col gap-1 px-3">
      {availableKeys.map((key) => {
        const config = getBuildingConfig(key)!;
        const cost = getBuildCost(key, 1);
        const affordable = canAfford(gameState.resources, cost);
        const workersOk = hasEnoughWorkers(available, config.workers);
        const canBuild = affordable && workersOk;
        const isSelected = pendingBuildKey === key;

        return (
          <button
            key={key}
            onClick={() => setPendingBuildKey(isSelected ? null : key)}
            disabled={!canBuild}
            title={
              !workersOk ? `Nedostatek pracovníků (potřeba: ${[
                config.workers.otroci > 0 && `${config.workers.otroci} otr.`,
                config.workers.plebejci > 0 && `${config.workers.plebejci} pleb.`,
                config.workers.patricijove > 0 && `${config.workers.patricijove} pat.`,
              ].filter(Boolean).join(", ")})` :
              !affordable ? "Nedostatek surovin" : undefined
            }
            className={[
              "w-full text-left flex flex-col gap-1 px-2 py-1.5 rounded border transition-colors disabled:cursor-not-allowed",
              isSelected
                ? "ring-1 ring-roman-gold bg-roman-gold/10 border-roman-gold/40"
                : canBuild
                  ? "border-roman-stone-dark/30 hover:border-roman-stone-dark/60 hover:bg-roman-stone/5"
                  : "border-roman-stone-dark/20 opacity-50",
            ].join(" ")}
          >
            <span className={`text-xs font-semibold ${canBuild ? "text-roman-stone/90" : "text-roman-stone/40"}`}>
              {config.name}
            </span>
            {Object.keys(cost).length > 0 && (
              <div className="flex flex-wrap gap-1">
                {Object.entries(cost).map(([k, v]) => (
                  <span
                    key={k}
                    className={`text-[10px] px-1 py-0.5 rounded border ${
                      canBuild
                        ? "border-roman-stone-dark/40 text-roman-stone/50"
                        : "border-roman-stone-dark/20 text-roman-stone/30"
                    }`}
                  >
                    {RESOURCE_LABELS[k as ResourceKey]} {v}
                  </span>
                ))}
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function BuildingsSidebarSection() {
  const [isOpen, setIsOpen] = useState(true);
  const [viewMode] = useLocalStorage<"cards" | "grid">("buildings-view-mode", "cards");
  const { selectedSettlement } = useGame();

  if (!selectedSettlement || viewMode !== "grid") return null;

  return (
    <div className="border-b border-roman-stone-dark/40">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-roman-stone text-xs uppercase tracking-wider hover:bg-roman-stone/5 transition-colors"
      >
        <span>Budovy</span>
        <span className="text-roman-stone/50">{isOpen ? "▾" : "▸"}</span>
      </button>
      {isOpen && <BuildingsContent />}
    </div>
  );
}
