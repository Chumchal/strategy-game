"use client";

import { getBuildCost, canAfford, getBuildingConfig, checkBuildingRequires, checkSettlementBuildingRequires, getEffectiveBuildingWorkers } from "@/features/buildings/utils/buildingUtils";
import { BuildingImage } from "@/features/buildings/components/BuildingImage";
import type { BuildingConfigEntry, WorkerRequirement } from "@/features/buildings/utils/buildingUtils";
import type { ResourceKey, Resources, SettlementBuilding, Construction, PlayerAge } from "@/core/types/game";
import { PLAYER_AGE_ORDER } from "@/core/types/game";
import { ConstructionProgress } from "@/features/construction/components/ConstructionProgress";
import { OperatingCostsBadge } from "@/features/operatingCosts";
import { UpgradeBlockedReasons } from "@/features/buildings/components/UpgradeBlockedReasons";
import { RESOURCE_LABELS } from "@/shared/constants/labels";

const RESOURCE_COLORS: Record<ResourceKey, string> = {
  jidlo: "bg-green-800/50 text-green-300",
  drevo: "bg-amber-800/50 text-amber-300",
  kamen: "bg-stone-700/50 text-stone-300",
  zelezo: "bg-blue-800/50 text-blue-300",
  stribro: "bg-slate-700/50 text-slate-300",
  zlato: "bg-yellow-700/50 text-yellow-300",
  vliv: "bg-purple-800/50 text-purple-300",
};

function CostDisplay({ cost }: { cost: Partial<Record<ResourceKey, number>> }) {
  const entries = Object.entries(cost) as [ResourceKey, number][];
  if (entries.length === 0) return null;
  return (
    <span className="text-roman-stone/60 text-xs">
      ({entries.map(([k, v]) => `${RESOURCE_LABELS[k]}: ${v}`).join(", ")})
    </span>
  );
}

interface BuildingCardProps {
  buildingKey: string;
  config: BuildingConfigEntry;
  instances: SettlementBuilding[];
  resources: Resources;
  available: WorkerRequirement;
  maxLevel: number;
  maxPerSettlement: number;
  activeConstructions: Construction[];
  slotsUsed: number;
  maxSlots: number;
  index: number;
  settlementBuildings: SettlementBuilding[];
  playerAge?: PlayerAge;
  onBuild: () => void;
  onUpgrade: (instanceId: string) => void;
}

export function BuildingCard({
  buildingKey,
  config,
  instances,
  resources,
  available,
  maxLevel,
  maxPerSettlement,
  activeConstructions,
  slotsUsed,
  maxSlots,
  index,
  settlementBuildings,
  playerAge,
  onBuild,
  onUpgrade,
}: BuildingCardProps) {
  const buildConstruction = activeConstructions.find((c) => c.type === "build");
  const inProgressBuildCount = activeConstructions.filter((c) => c.type === "build").length;
  const count = instances.length + inProgressBuildCount;
  const isFull = count >= maxPerSettlement;
  const noSlots = slotsUsed >= maxSlots;
  const buildCost = getBuildCost(buildingKey, 1);
  const workersOk =
    available.otroci >= config.workers.otroci &&
    available.plebejci >= config.workers.plebejci &&
    available.patricijove >= config.workers.patricijove;
  const canBuild = !isFull && !noSlots && canAfford(resources, buildCost) && workersOk;

  // Pro zobrazení obrázku použijeme úroveň nejvyšší existující instance, nebo 1 pokud žádná není
  const displayLevel = instances.length > 0
    ? Math.max(...instances.map((i) => i.level))
    : 1;

  return (
    <div
      className="bg-roman-dark-lighter border border-roman-stone-dark/40 flex flex-row animate-building-card-enter"
      style={{ animationDelay: `${index * 50}ms` }}
    >

      {/* Levá sekce – obrázek budovy */}
      <div className="w-20 shrink-0 flex items-center justify-center bg-roman-dark border-r border-roman-stone-dark/40">
        <BuildingImage
          buildingKey={buildingKey}
          level={displayLevel}
          alt={config.name}
          width={80}
          height={80}
          className="object-cover w-full h-full"
        />
      </div>

      {/* Střední sekce – info */}
      <div className="w-60 shrink-0 p-3 flex flex-col gap-1.5">
        {/* Název a počet */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-roman-gold font-semibold text-sm">{config.name}</span>
          <span className={`text-xs px-1.5 py-0.5 rounded shrink-0 ${isFull ? "bg-red-900/40 text-red-400" : "bg-roman-stone-dark/40 text-roman-stone/70"}`}>
            {count}/{maxPerSettlement}
          </span>
        </div>

        {/* Popis */}
        <p className="text-roman-stone/60 text-xs leading-snug">{config.description}</p>

        {/* Ovlivňované suroviny */}
        <div className="flex flex-wrap gap-1">
          {config.affects.map((r) => (
            <span key={r} className={`text-xs px-1.5 py-0.5 rounded ${RESOURCE_COLORS[r]}`}>
              {RESOURCE_LABELS[r]}
            </span>
          ))}
        </div>

        {/* Provozní náklady */}
        <OperatingCostsBadge buildingKey={buildingKey} level={displayLevel} />

        {/* Min. věk hráče */}
        {config.minPlayerAge && (
          <span className="text-[10px] text-roman-stone/45 leading-tight">
            Vyžaduje věk hráče: {config.minPlayerAge}
          </span>
        )}

        {/* Podmínky na existující budovy v sídlu */}
        {config.settlementRequires && config.settlementRequires.length > 0 && (
          <div className="flex flex-col gap-0.5">
            {config.settlementRequires.map(({ buildingKey: reqKey, minCount = 1, minLevel = 1 }) => {
              const reqName = getBuildingConfig(reqKey)?.name ?? reqKey;
              const label = minCount > 1 || minLevel > 1
                ? `${reqName}${minCount > 1 ? ` ×${minCount}` : ""}${minLevel > 1 ? ` (úr. ${minLevel}+)` : ""}`
                : reqName;
              return (
                <span key={reqKey} className="text-[10px] text-roman-stone/45 leading-tight">
                  Vyžaduje: {label}
                </span>
              );
            })}
          </div>
        )}

        {/* Tlačítko stavby nebo průběh stavby */}
        <div className="mt-auto pt-1">
          {buildConstruction ? (
            <ConstructionProgress construction={buildConstruction} label="Staví se" />
          ) : (
            <button
              onClick={onBuild}
              disabled={!canBuild}
              className="w-full text-xs px-2 py-1.5 bg-roman-gold/15 border border-roman-gold/40 text-roman-gold hover:bg-roman-gold/25 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              title={
                isFull ? "Dosažen maximální počet budov" :
                noSlots ? `Stavební sloty obsazeny (${slotsUsed}/${maxSlots})` :
                !workersOk ? `Nedostatek pracovníků (potřeba: ${[
                  config.workers.otroci > 0 && `${config.workers.otroci} otr.`,
                  config.workers.plebejci > 0 && `${config.workers.plebejci} pleb.`,
                  config.workers.patricijove > 0 && `${config.workers.patricijove} pat.`,
                ].filter(Boolean).join(", ")})` :
                undefined
              }
            >
              {isFull ? "Plná kapacita" : "Postav"}
              {!isFull && <span className="ml-1 text-roman-stone/50"><CostDisplay cost={buildCost} /></span>}
              {!isFull && (config.workers.otroci > 0 || config.workers.plebejci > 0 || config.workers.patricijove > 0) && (
                <span className={`ml-1 text-xs ${workersOk ? "text-roman-stone/50" : "text-red-400/80"}`}>
                  · {[
                    config.workers.otroci > 0 && `${config.workers.otroci} otr.`,
                    config.workers.plebejci > 0 && `${config.workers.plebejci} pleb.`,
                    config.workers.patricijove > 0 && `${config.workers.patricijove} pat.`,
                  ].filter(Boolean).join(", ")}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Pravá sekce – upgrade existujících instancí */}
      <div className="w-36 shrink-0 p-3 flex flex-col gap-2 border-l border-roman-stone-dark/40">
        {instances.map((inst) => {
          const upgradeConstruction = activeConstructions.find(
            (c) => c.type === "upgrade" && c.buildingInstanceId === inst.id
          );
          const isMaxAbsolute = inst.level >= config.levels.length;
          const isMaxForAge = inst.level >= maxLevel && maxLevel < config.levels.length;
          const isMaxLevel = isMaxAbsolute || isMaxForAge;
          const nextLevel = inst.level + 1;
          const upgradeCost = isMaxLevel ? {} : getBuildCost(buildingKey, nextLevel);
          const nextLevelConfig = isMaxLevel ? undefined : config.levels.find((l) => l.level === nextLevel);
          const levelRequiresMet = checkBuildingRequires(nextLevelConfig?.requires, settlementBuildings);
          const levelSettlementRequiresMet = checkSettlementBuildingRequires(nextLevelConfig?.settlementRequires, settlementBuildings);
          const levelPlayerAgeMet = nextLevelConfig?.minPlayerAge && playerAge !== undefined
            ? PLAYER_AGE_ORDER.indexOf(playerAge) >= PLAYER_AGE_ORDER.indexOf(nextLevelConfig.minPlayerAge)
            : true;
          const currentWorkers = getEffectiveBuildingWorkers(config, inst.level);
          const nextLevelWorkers = getEffectiveBuildingWorkers(config, nextLevel);
          const workersOkForUpgrade =
            available.otroci >= nextLevelWorkers.otroci - currentWorkers.otroci &&
            available.plebejci >= nextLevelWorkers.plebejci - currentWorkers.plebejci &&
            available.patricijove >= nextLevelWorkers.patricijove - currentWorkers.patricijove;
          const canUpgrade = !isMaxLevel && !upgradeConstruction && !noSlots && canAfford(resources, upgradeCost) && levelRequiresMet && levelSettlementRequiresMet && levelPlayerAgeMet && workersOkForUpgrade;
          return (
            <div key={inst.id} className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-1">
                <span className="text-roman-stone/80 text-xs">Úr. {inst.level}</span>
                {isMaxAbsolute ? (
                  <span className="text-roman-stone/40 text-xs">Max</span>
                ) : isMaxForAge ? (
                  <span className="text-amber-500/70 text-xs">Max věk</span>
                ) : upgradeConstruction ? null : (
                  <button
                    onClick={() => onUpgrade(inst.id)}
                    disabled={!canUpgrade}
                    className="text-xs px-2 py-0.5 bg-roman-gold/10 border border-roman-gold/30 text-roman-gold hover:bg-roman-gold/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    title={
                      noSlots ? `Stavební sloty obsazeny (${slotsUsed}/${maxSlots})` :
                      !workersOkForUpgrade ? "Nedostatek volných pracovníků pro upgrade" :
                      !levelRequiresMet || !levelSettlementRequiresMet ? "Nesplněné podmínky pro tento level" :
                      Object.entries(upgradeCost).map(([k, v]) => `${RESOURCE_LABELS[k as ResourceKey]}: ${v}`).join(", ")
                    }
                  >
                    ↑ Lv.{nextLevel}
                  </button>
                )}
              </div>
              {!isMaxLevel && !isMaxForAge && !upgradeConstruction && (
                <UpgradeBlockedReasons
                  requires={nextLevelConfig?.requires}
                  settlementRequires={nextLevelConfig?.settlementRequires}
                  levelRequiresMet={levelRequiresMet}
                  levelSettlementRequiresMet={levelSettlementRequiresMet}
                  minPlayerAge={nextLevelConfig?.minPlayerAge}
                  levelPlayerAgeMet={levelPlayerAgeMet}
                />
              )}
              {upgradeConstruction && (
                <ConstructionProgress construction={upgradeConstruction} label={`→ Lv.${nextLevel}`} />
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
}
