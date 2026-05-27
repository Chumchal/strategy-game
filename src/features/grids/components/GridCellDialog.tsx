"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { useGame } from "@/core/contexts/GameContext";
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
import { BuildingImage } from "@/features/buildings/components/BuildingImage";
import { getMaxConcurrentSlots } from "@/features/construction/utils/constructionUtils";
import { ConstructionProgress } from "@/features/construction/components/ConstructionProgress";
import { OperatingCostsBadge } from "@/features/operatingCosts";
import { UpgradeBlockedReasons } from "@/features/buildings/components/UpgradeBlockedReasons";
import { getAllowedGrids, isBuildingAllowedInGrid } from "@/features/grids/utils/gridCellUtils";
import type { SettlementBuilding, Construction, GridId } from "@/core/types/game";
import type { ResourceKey } from "@/core/types/game";
import type { IGridConfig } from "@/features/grids/types";

const RESOURCE_LABELS: Record<ResourceKey, string> = {
  jidlo: "Jídlo", drevo: "Dřevo", kamen: "Kámen", zelezo: "Železo",
  stribro: "Stříbro", zlato: "Zlato", vliv: "Vliv",
};

const CATEGORY_ORDER = ["food", "production", "housing", "public"] as const;

const CATEGORY_LABELS: Record<string, string> = {
  food: "Jídlo", production: "Výroba", housing: "Bydlení", public: "Veřejné",
};

interface GridCellDialogProps {
  cell: number;
  occupying: SettlementBuilding | null;
  construction: Construction | null;
  settlementId: string;
  gridId: GridId;
  gridConfig: IGridConfig;
  onClose: () => void;
  onStartMove: (buildingId: string) => void;
}

export function GridCellDialog({
  cell,
  occupying,
  construction,
  settlementId,
  gridId,
  gridConfig,
  onClose,
  onStartMove,
}: GridCellDialogProps) {
  const { gameState, buildBuilding, upgradeBuilding, setGridPosition, moveBuildingToGrid } = useGame();
  const [tab, setTab] = useState<"new" | "existing">("new");

  if (!gameState) return null;
  const settlement = gameState.settlements.find((s) => s.id === settlementId);
  if (!settlement) return null;

  const settlementConstructions = (gameState.constructions ?? []).filter(
    (c) => c.settlementId === settlementId
  );
  const slotsUsed = settlementConstructions.length;
  const maxSlots = getMaxConcurrentSlots(settlement.age);
  const available = getAvailableWorkers(settlement);
  const rule = gridConfig.getCellRule(cell);

  // Budovy dostupné pro stavbu na této buňce a v této mřížce
  const buildableKeys = BUILDING_KEYS.filter((key) => {
    const config = getBuildingConfig(key);
    if (!config) return false;
    if (getMaxBuildingLevel(config, settlement.age) === 0) return false;
    if (!checkBuildingRequires(config.requires, settlement.buildings)) return false;
    if (!checkSettlementBuildingRequires(config.settlementRequires, settlement.buildings)) return false;
    const inProgressCount = settlementConstructions.filter(
      (c) => c.buildingKey === key && c.type === "build"
    ).length;
    const currentCount =
      settlement.buildings.filter((b) => b.buildingKey === key).length + inProgressCount;
    if (currentCount >= getMaxPerSettlement(config, settlement.age)) return false;
    if (!gridConfig.isBuildingAllowedOnCell(key, config.category, cell)) return false;
    if (!isBuildingAllowedInGrid(key, gridId)) return false;
    return true;
  });

  // Existující budovy přiřazené do této mřížky, bez pozice, umístitelné na tuto buňku
  const unpositioned = settlement.buildings.filter((b) => {
    if (b.gridPosition !== undefined) return false;
    if ((b.gridId ?? "main") !== gridId) return false;
    const config = getBuildingConfig(b.buildingKey);
    if (!config) return false;
    return gridConfig.isBuildingAllowedOnCell(b.buildingKey, config.category, cell);
  });

  function handleBuild(key: string) {
    buildBuilding(settlementId, key, cell, gridId);
    onClose();
  }

  function handlePlace(buildingId: string) {
    setGridPosition(settlementId, buildingId, cell, gridId);
    onClose();
  }

  function handleUpgrade(instanceId: string) {
    upgradeBuilding(settlementId, instanceId);
    onClose();
  }

  function handleRemove() {
    if (occupying) {
      setGridPosition(settlementId, occupying.id, undefined);
    }
    onClose();
  }

  function handleMove() {
    if (occupying) {
      onStartMove(occupying.id);
    }
  }

  function handleMoveToCity() {
    if (occupying) {
      moveBuildingToGrid(settlementId, occupying.id, "city");
      onClose();
    }
  }

  function handleMoveToMain() {
    if (occupying) {
      moveBuildingToGrid(settlementId, occupying.id, "main");
      onClose();
    }
  }

  const occupyingAllowedGrids = occupying ? getAllowedGrids(occupying.buildingKey) : [];
  const canMoveToCity = occupying && gridId === "main" && occupyingAllowedGrids.includes("city");
  const canMoveToMain = occupying && gridId === "city";

  const content = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className={`bg-roman-dark border border-roman-gold/20 rounded-lg shadow-2xl shadow-black/70 max-h-[80vh] flex flex-col ${!occupying && !construction ? "w-auto" : "w-80"}`}>
        {/* Záhlaví */}
        <div className="flex items-center justify-between p-3 border-b border-roman-stone-dark/40">
          <div>
            <span className="text-roman-gold text-sm font-semibold">Parcela: {cell}</span>
            {gridId === "city" && (
              <span className="ml-2 text-roman-stone/40 text-xs">centrum</span>
            )}
            {rule && (
              <span className="ml-2 text-roman-stone/50 text-xs">
                {rule.allowedBuildings?.length
                  ? rule.allowedBuildings.map((k) => getBuildingConfig(k)?.name ?? k).join(", ")
                  : rule.allowedCategories?.map((c) => CATEGORY_LABELS[c] ?? c).join(", ")}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-roman-stone/50 hover:text-roman-stone/80 text-lg leading-none transition-colors"
          >
            ×
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-3 flex flex-col gap-3">
          {/* Stavba probíhá */}
          {construction && !occupying && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 shrink-0 bg-roman-dark-lighter border border-roman-stone-dark/40 rounded overflow-hidden">
                  <BuildingImage
                    buildingKey={construction.buildingKey}
                    level={1}
                    alt={construction.buildingKey}
                    width={40}
                    height={40}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-roman-stone/80 text-xs font-semibold">
                    {getBuildingConfig(construction.buildingKey)?.name ?? construction.buildingKey}
                  </p>
                  <p className="text-roman-stone/50 text-xs">Probíhá výstavba</p>
                </div>
              </div>
              <ConstructionProgress construction={construction} label="Staví se" />
            </div>
          )}

          {/* Obsazená buňka */}
          {occupying && (() => {
            const config = getBuildingConfig(occupying.buildingKey);
            if (!config) return null;
            const upgradeConstruction = settlementConstructions.find(
              (c) => c.type === "upgrade" && c.buildingInstanceId === occupying.id
            );
            const isMaxAbsolute = occupying.level >= config.levels.length;
            const maxLevel = getMaxBuildingLevel(config, settlement.age);
            const isMaxForAge = occupying.level >= maxLevel && maxLevel < config.levels.length;
            const isMaxLevel = isMaxAbsolute || isMaxForAge;
            const upgradeCost = isMaxLevel ? {} : getBuildCost(occupying.buildingKey, occupying.level + 1);
            const nextLevel = occupying.level + 1;
            const nextLevelConfig = isMaxLevel ? undefined : config.levels.find((l) => l.level === nextLevel);
            const levelRequiresMet = checkBuildingRequires(nextLevelConfig?.requires, settlement.buildings);
            const levelSettlementRequiresMet = checkSettlementBuildingRequires(nextLevelConfig?.settlementRequires, settlement.buildings);
            const canUpgrade =
              !isMaxLevel && !upgradeConstruction && slotsUsed < maxSlots &&
              canAfford(gameState.resources, upgradeCost) && levelRequiresMet && levelSettlementRequiresMet;

            return (
              <div className="flex flex-col gap-3">
                {/* Info o budově */}
                <div className="flex items-start gap-3">
                  <div className="w-36 h-36 shrink-0 bg-roman-dark-lighter border border-roman-stone-dark/40 rounded overflow-hidden">
                    <BuildingImage
                      buildingKey={occupying.buildingKey}
                      level={occupying.level}
                      alt={config.name}
                      width={56}
                      height={56}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-roman-gold text-base font-semibold">{config.name}</span>
                    <span className="text-roman-stone/60 text-xs">Úroveň {occupying.level}</span>
                    <div className="flex flex-wrap gap-1 mt-0.5">
                      {config.affects.map((r) => (
                        <span key={r} className="text-xs text-roman-stone/50">{RESOURCE_LABELS[r]}</span>
                      ))}
                    </div>
                    <OperatingCostsBadge buildingKey={occupying.buildingKey} level={occupying.level} />
                  </div>
                </div>

                {/* Upgrade */}
                <div className="flex flex-col gap-1">
                  {upgradeConstruction ? (
                    <ConstructionProgress
                      construction={upgradeConstruction}
                      label={`→ Úr. ${occupying.level + 1}`}
                    />
                  ) : isMaxAbsolute ? (
                    <span className="text-roman-stone/40 text-xs">Max. úroveň</span>
                  ) : isMaxForAge ? (
                    <span className="text-amber-500/70 text-xs">Max. pro tento věk</span>
                  ) : (
                    <>
                      <button
                        onClick={() => handleUpgrade(occupying.id)}
                        disabled={!canUpgrade}
                        className="w-full text-xs px-2 py-1.5 bg-roman-gold/10 border border-roman-gold/30 text-roman-gold hover:bg-roman-gold/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors rounded"
                        title={
                          slotsUsed >= maxSlots
                            ? `Stavební sloty obsazeny (${slotsUsed}/${maxSlots})`
                            : Object.entries(upgradeCost)
                                .map(([k, v]) => `${RESOURCE_LABELS[k as ResourceKey]}: ${v}`)
                                .join(", ")
                        }
                      >
                        ↑ Upgradovat na úr. {occupying.level + 1}
                        {Object.keys(upgradeCost).length > 0 && (
                          <span className="ml-1 text-roman-stone/50">
                            ({Object.entries(upgradeCost).map(([k, v]) => `${RESOURCE_LABELS[k as ResourceKey]}: ${v}`).join(", ")})
                          </span>
                        )}
                      </button>
                      <UpgradeBlockedReasons
                        requires={nextLevelConfig?.requires}
                        settlementRequires={nextLevelConfig?.settlementRequires}
                        levelRequiresMet={levelRequiresMet}
                        levelSettlementRequiresMet={levelSettlementRequiresMet}
                      />
                    </>
                  )}
                </div>

                {/* Akce */}
                <div className="flex flex-wrap gap-2 pt-1 border-t border-roman-stone-dark/30">
                  <button
                    onClick={handleMove}
                    className="flex-1 text-xs px-2 py-1.5 border border-roman-stone-dark/40 text-roman-stone/60 hover:text-roman-stone/90 hover:border-roman-stone-dark/70 transition-colors rounded"
                  >
                    Přesunout
                  </button>
                  {canMoveToCity && (
                    <button
                      onClick={handleMoveToCity}
                      className="flex-1 text-xs px-2 py-1.5 border border-roman-gold/30 text-roman-gold/70 hover:text-roman-gold hover:border-roman-gold/60 transition-colors rounded"
                    >
                      → Centrum
                    </button>
                  )}
                  {canMoveToMain && (
                    <button
                      onClick={handleMoveToMain}
                      className="flex-1 text-xs px-2 py-1.5 border border-roman-stone-dark/40 text-roman-stone/60 hover:text-roman-stone/90 hover:border-roman-stone-dark/70 transition-colors rounded"
                    >
                      → Hlavní mřížka
                    </button>
                  )}
                  <button
                    onClick={handleRemove}
                    className="flex-1 text-xs px-2 py-1.5 border border-red-900/40 text-red-400/70 hover:text-red-400 hover:border-red-900/70 transition-colors rounded"
                  >
                    Odebrat z mřížky
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Prázdná buňka – záložky + sloupce dle kategorií */}
          {!occupying && !construction && (
            <>
              {/* Přepínač záložek */}
              <div className="flex gap-1">
                <button
                  onClick={() => setTab("new")}
                  className={`flex-1 text-xs py-1 border transition-colors rounded ${
                    tab === "new"
                      ? "border-roman-gold/40 text-roman-stone/80 bg-roman-dark-lighter"
                      : "border-roman-stone-dark/30 text-roman-stone/40 hover:text-roman-stone/60"
                  }`}
                >
                  Nová budova
                </button>
                <button
                  onClick={() => setTab("existing")}
                  className={`flex-1 text-xs py-1 border transition-colors rounded ${
                    tab === "existing"
                      ? "border-roman-gold/40 text-roman-stone/80 bg-roman-dark-lighter"
                      : "border-roman-stone-dark/30 text-roman-stone/40 hover:text-roman-stone/60"
                  }`}
                >
                  Umístit existující
                  {unpositioned.length > 0 && (
                    <span className="ml-1 text-roman-gold/60">({unpositioned.length})</span>
                  )}
                </button>
              </div>

              {/* Záložka: Nová budova */}
              {tab === "new" && (() => {
                const cols = CATEGORY_ORDER
                  .map((cat) => ({
                    cat,
                    keys: buildableKeys.filter((k) => getBuildingConfig(k)?.category === cat),
                  }))
                  .filter(({ keys }) => keys.length > 0);

                if (cols.length === 0) {
                  return (
                    <p className="text-roman-stone/40 text-xs text-center py-3">
                      Žádná budova není dostupná pro tuto buňku.
                    </p>
                  );
                }

                return (
                  <div className="flex flex-row gap-3">
                    {cols.map(({ cat, keys }) => (
                      <div key={cat} className="flex flex-col gap-1.5 min-w-37.5">
                        <p className="text-roman-stone/40 text-[10px] uppercase tracking-wider border-b border-roman-stone-dark/30 pb-1">
                          {CATEGORY_LABELS[cat]}
                        </p>
                        {keys.map((key) => {
                          const config = getBuildingConfig(key)!;
                          const cost = getBuildCost(key, 1);
                          const workersOk = hasEnoughWorkers(available, config.workers);
                          const affordable = canAfford(gameState.resources, cost);
                          const noSlots = slotsUsed >= maxSlots;
                          const canBuild = affordable && workersOk && !noSlots;
                          return (
                            <div
                              key={key}
                              onClick={canBuild ? () => handleBuild(key) : undefined}
                              title={
                                noSlots ? `Stavební sloty obsazeny (${slotsUsed}/${maxSlots})` :
                                !workersOk ? "Nedostatek pracovníků" :
                                !affordable ? "Nedostatek surovin" : undefined
                              }
                              className={`flex items-center gap-2 p-1.5 bg-roman-dark-lighter border border-roman-stone-dark/30 rounded transition-colors ${
                                canBuild
                                  ? "cursor-pointer hover:border-roman-gold/50 hover:bg-roman-dark"
                                  : "cursor-not-allowed opacity-50"
                              }`}
                            >
                              <div className="w-7 h-7 shrink-0 overflow-hidden rounded">
                                <BuildingImage
                                  buildingKey={key}
                                  level={1}
                                  alt={config.name}
                                  width={28}
                                  height={28}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-roman-stone/80 text-xs font-semibold truncate">{config.name}</p>
                                <p className="text-roman-stone/40 text-[10px] truncate">
                                  {Object.entries(cost).map(([k, v]) => `${RESOURCE_LABELS[k as ResourceKey]}: ${v}`).join(", ")}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* Záložka: Umístit existující */}
              {tab === "existing" && (() => {
                const cols = CATEGORY_ORDER
                  .map((cat) => ({
                    cat,
                    buildings: unpositioned.filter((b) => getBuildingConfig(b.buildingKey)?.category === cat),
                  }))
                  .filter(({ buildings }) => buildings.length > 0);

                if (cols.length === 0) {
                  return (
                    <p className="text-roman-stone/40 text-xs text-center py-3">
                      Žádná existující budova není dostupná pro umístění.
                    </p>
                  );
                }

                return (
                  <div className="flex flex-row gap-3">
                    {cols.map(({ cat, buildings }) => (
                      <div key={cat} className="flex flex-col gap-1.5 min-w-37.5">
                        <p className="text-roman-stone/40 text-[10px] uppercase tracking-wider border-b border-roman-stone-dark/30 pb-1">
                          {CATEGORY_LABELS[cat]}
                        </p>
                        {buildings.map((b) => {
                          const config = getBuildingConfig(b.buildingKey);
                          if (!config) return null;
                          return (
                            <div
                              key={b.id}
                              onClick={() => handlePlace(b.id)}
                              className="flex items-center gap-2 p-1.5 bg-roman-dark-lighter border border-roman-stone-dark/30 rounded transition-colors cursor-pointer hover:border-roman-gold/50 hover:bg-roman-dark"
                            >
                              <div className="w-7 h-7 shrink-0 overflow-hidden rounded">
                                <BuildingImage
                                  buildingKey={b.buildingKey}
                                  level={b.level}
                                  alt={config.name}
                                  width={28}
                                  height={28}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-roman-stone/80 text-xs font-semibold truncate">{config.name}</p>
                                <p className="text-roman-stone/40 text-[10px]">Úr. {b.level}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                );
              })()}
            </>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(content, document.body);
}
