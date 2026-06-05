"use client";

import { useState } from "react";
import {
  ArrowLeftRight,
  LogOut,
  Landmark,
  LayoutGrid,
  CirclePause,
  CirclePlay,
  Trash2,
  Check,
  X,
  ChevronsUp,
} from "lucide-react";
import {
  getBuildingConfig,
  getBuildCost,
  canAfford,
  getMaxBuildingLevel,
  checkBuildingRequires,
  checkSettlementBuildingRequires,
  getEffectiveBuildingWorkers,
  getAvailableWorkers,
  getDemolishRefund,
} from "@/features/buildings/utils/buildingUtils";
import { BuildingImage } from "@/features/buildings/components/BuildingImage";
import { ConstructionProgress } from "@/features/construction/components/ConstructionProgress";
import { OperatingCostsBadge } from "@/features/operatingCosts";
import { UpgradeBlockedReasons } from "@/features/buildings/components/UpgradeBlockedReasons";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import type {
  SettlementBuilding,
  Construction,
  Settlement,
  Resources,
  ResourceKey,
  PlayerAge,
} from "@/core/types/game";
import { PLAYER_AGE_ORDER } from "@/core/types/game";

// Barevné třídy pro odznaky surovin ovlivněných budovou
const RESOURCE_COLORS: Record<ResourceKey, string> = {
  jidlo: "bg-green-800/50 text-green-300",
  drevo: "bg-amber-800/50 text-amber-300",
  kamen: "bg-stone-700/50 text-stone-300",
  zelezo: "bg-blue-800/50 text-blue-300",
  stribro: "bg-slate-700/50 text-slate-300",
  zlato: "bg-yellow-700/50 text-yellow-300",
  vliv: "bg-purple-800/50 text-purple-300",
};

// Props panelu obsazené buňky gridu
interface OccupiedCellPanelProps {
  occupying: SettlementBuilding;
  settlement: Settlement;
  resources: Resources;
  settlementConstructions: Construction[];
  slotsUsed: number;
  maxSlots: number;
  playerAge: PlayerAge;
  canMoveToCity: boolean;
  canMoveToMain: boolean;
  onUpgrade: (instanceId: string) => void;
  onMove: () => void;
  onMoveToCity: () => void;
  onMoveToMain: () => void;
  onRemove: () => void;
  onDemolish: () => void;
  onTogglePaused: () => void;
}

/**
 * Panel pro obsazenou buňku gridu — zobrazuje detail budovy (obrázek, úroveň, pracovníci, ovlivněné suroviny),
 * akční tlačítka (pozastavit, přesunout, odebrat, přesunout mezi gridy, zbourat) a sekci pro upgrade.
 * @param {OccupiedCellPanelProps} props - Data budovy, sídla, zdrojů a handlery pro všechny akce.
 * @returns {JSX.Element | null} - Panel s detailem a akcemi, nebo null pokud konfig budovy neexistuje.
 */
export function OccupiedCellPanel({
  occupying,
  settlement,
  resources,
  settlementConstructions,
  slotsUsed,
  maxSlots,
  playerAge,
  canMoveToCity,
  canMoveToMain,
  onUpgrade,
  onMove,
  onMoveToCity,
  onMoveToMain,
  onRemove,
  onDemolish,
  onTogglePaused,
}: OccupiedCellPanelProps) {
  const [confirmDemolish, setConfirmDemolish] = useState(false);

  const config = getBuildingConfig(occupying.buildingKey);
  if (!config) return null;

  const upgradeConstruction = settlementConstructions.find(
    (c) => c.type === "upgrade" && c.buildingInstanceId === occupying.id
  );
  const isMaxAbsolute = occupying.level >= config.levels.length;
  const maxLevel = getMaxBuildingLevel(config, settlement.age, playerAge);
  const isMaxForAge = occupying.level >= maxLevel && maxLevel < config.levels.length;
  const isMaxLevel = isMaxAbsolute || isMaxForAge;
  const upgradeCost = isMaxLevel ? {} : getBuildCost(occupying.buildingKey, occupying.level + 1);
  const nextLevel = occupying.level + 1;
  const nextLevelConfig = isMaxLevel ? undefined : config.levels.find((l) => l.level === nextLevel);
  const levelRequiresMet = checkBuildingRequires(nextLevelConfig?.requires, settlement.buildings);
  const levelSettlementRequiresMet = checkSettlementBuildingRequires(
    nextLevelConfig?.settlementRequires,
    settlement.buildings
  );
  const levelPlayerAgeMet = nextLevelConfig?.minPlayerAge
    ? PLAYER_AGE_ORDER.indexOf(playerAge) >= PLAYER_AGE_ORDER.indexOf(nextLevelConfig.minPlayerAge)
    : true;
  const currentWorkers = getEffectiveBuildingWorkers(config, occupying.level);
  const nextWorkers = getEffectiveBuildingWorkers(config, nextLevel);
  const available = getAvailableWorkers(settlement, settlementConstructions);
  const workersOkForUpgrade =
    available.otroci >= nextWorkers.otroci - currentWorkers.otroci &&
    available.plebejci >= nextWorkers.plebejci - currentWorkers.plebejci &&
    available.patricijove >= nextWorkers.patricijove - currentWorkers.patricijove;
  const canUpgrade =
    !isMaxLevel &&
    !upgradeConstruction &&
    slotsUsed < maxSlots &&
    canAfford(resources, upgradeCost) &&
    levelRequiresMet &&
    levelSettlementRequiresMet &&
    levelPlayerAgeMet &&
    workersOkForUpgrade;

  const refund = getDemolishRefund(occupying.buildingKey, occupying.level);
  const refundTitle = (Object.entries(refund) as [ResourceKey, number][])
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `${RESOURCE_LABELS[k]}: ${v}`)
    .join(", ");
  const totalPopBonus = config.levels
    .filter((l) => l.level <= occupying.level)
    .reduce(
      (acc, l) => ({
        otroci: acc.otroci + (l.populationBonus?.otroci ?? 0),
        plebejci: acc.plebejci + (l.populationBonus?.plebejci ?? 0),
        patricijove: acc.patricijove + (l.populationBonus?.patricijove ?? 0),
      }),
      { otroci: 0, plebejci: 0, patricijove: 0 }
    );
  const popLossEntries = (
    [
      [totalPopBonus.otroci, "otroků"],
      [totalPopBonus.plebejci, "plebejců"],
      [totalPopBonus.patricijove, "patricijů"],
    ] as [number, string][]
  ).filter(([v]) => v > 0);

  const iconBtn =
    "flex h-10 w-10 shrink-0 items-center justify-center rounded border transition-colors";

  return (
    <div className="flex flex-col gap-3">
      {/* Info o budově a akční tlačítka */}
      <div className="flex items-stretch gap-2">
        {/* Ikony akcí */}
        <div className="flex flex-col justify-start gap-3.5">
          <button
            onClick={onTogglePaused}
            title={occupying.paused ? "Obnovit" : "Pozastavit"}
            className={`${iconBtn} ${
              occupying.paused
                ? "border-amber-700/60 bg-amber-950/30 text-amber-400/80 hover:bg-amber-950/50 hover:text-amber-400"
                : "border-roman-stone-dark/40 text-roman-stone/50 hover:border-roman-stone-dark/70 hover:text-roman-stone/80"
            }`}
          >
            {occupying.paused ? <CirclePlay size={24} /> : <CirclePause size={24} />}
          </button>
          <button
            onClick={onMove}
            title="Přesunout v mřížce"
            className={`${iconBtn} border-roman-stone-dark/40 text-roman-stone/55 hover:border-roman-stone-dark/70 hover:text-roman-stone/90`}
          >
            <ArrowLeftRight size={24} />
          </button>
          <button
            onClick={onRemove}
            title="Odebrat z mřížky"
            className={`${iconBtn} border-red-900/40 text-red-400/60 hover:border-red-900/70 hover:text-red-400`}
          >
            <LogOut size={24} />
          </button>
          {canMoveToCity && (
            <button
              onClick={onMoveToCity}
              title="→ Centrum"
              className={`${iconBtn} border-roman-gold/30 text-roman-gold/65 hover:border-roman-gold/60 hover:text-roman-gold`}
            >
              <Landmark size={24} />
            </button>
          )}
          {canMoveToMain && (
            <button
              onClick={onMoveToMain}
              title="→ Hlavní mřížka"
              className={`${iconBtn} border-roman-stone-dark/40 text-roman-stone/55 hover:border-roman-stone-dark/70 hover:text-roman-stone/90`}
            >
              <LayoutGrid size={24} />
            </button>
          )}

          <div className="relative">
            <button
              onClick={() => setConfirmDemolish((v) => !v)}
              title={refundTitle ? `Zbourat (vráceno: ${refundTitle})` : "Zbourat"}
              className={`${iconBtn} ${
                confirmDemolish
                  ? "border-red-700/60 bg-red-950/30 text-red-400"
                  : "border-red-900/40 text-red-400/55 hover:border-red-900/70 hover:text-red-400"
              }`}
            >
              <Trash2 size={24} />
            </button>
            {confirmDemolish && (
              <div className="bg-roman-dark absolute -top-8 left-full z-20 ml-2 flex flex-col items-center gap-1.5 rounded border border-red-800/60 px-3 py-1.5 whitespace-nowrap shadow-lg">
                <span className="text-lg text-red-300/80">Zbourat ?</span>
                {popLossEntries.length > 0 && (
                  <span className="text-xs text-red-400/70">
                    −{popLossEntries.map(([v, label]) => `${v} ${label}`).join(", ")}
                  </span>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      onDemolish();
                      setConfirmDemolish(false);
                    }}
                    className="text-red-400 transition-colors hover:text-red-300"
                    title="Potvrdit"
                  >
                    <Check size={24} />
                  </button>
                  <button
                    onClick={() => setConfirmDemolish(false)}
                    className="text-roman-stone/50 hover:text-roman-stone/80 transition-colors"
                    title="Zrušit"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        {/* Sekce informací a upgrade */}
        <div className="flex flex-1 flex-col gap-3">
          {/* Informace o budově */}
          <div className="flex items-start gap-3 p-0.5">
            {/* Obrázek */}
            <div className="bg-roman-dark-lighter border-roman-stone-dark/40 h-50 w-50 shrink-0 overflow-hidden rounded border">
              <BuildingImage
                buildingKey={occupying.buildingKey}
                level={occupying.level}
                alt={config.name}
                width={56}
                height={56}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Info */}
            <div className="">
              <div className="flex items-center gap-2">
                <span className="text-roman-gold text-xl font-semibold">{config.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-roman-stone/60 block py-0.5 text-xs">
                  Úroveň {occupying.level}
                </span>
                {occupying.paused && (
                  <span className="rounded bg-amber-900/40 px-1.5 py-0.5 text-xs text-amber-400/80">
                    Pozastaveno
                  </span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {config.affects.map((r) => (
                  <span key={r} className={`rounded px-1.5 py-0.5 text-xs ${RESOURCE_COLORS[r]}`}>
                    {RESOURCE_LABELS[r]}
                  </span>
                ))}
              </div>
              {(currentWorkers.otroci > 0 ||
                currentWorkers.plebejci > 0 ||
                currentWorkers.patricijove > 0) && (
                <table className="text-roman-stone/50 mt-2 text-sm">
                  <tbody>
                    {(
                      [
                        [currentWorkers.otroci, "x otrok"],
                        [currentWorkers.plebejci, "x plebej"],
                        [currentWorkers.patricijove, "x patricij"],
                      ] as [number, string][]
                    )
                      .filter(([count]) => count > 0)
                      .map(([count, label], i) => (
                        <tr key={label}>
                          <td className="pr-2">{i === 0 ? "Pracovníci:" : ""}</td>
                          <td className="pr-0 text-right">{count}</td>
                          <td>{label}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              )}
              {config.minPlayerAge && (
                <span className="text-roman-stone/45 text-[10px] leading-tight">
                  Min. věk hráče: {config.minPlayerAge}
                </span>
              )}
              <OperatingCostsBadge buildingKey={occupying.buildingKey} level={occupying.level} />
            </div>
          </div>
          {/* Upgrade */}
          <div className="flex flex-col gap-1 p-0.5">
            {upgradeConstruction ? (
              <ConstructionProgress
                construction={upgradeConstruction}
                label={`→ Úr. ${occupying.level + 1}`}
              />
            ) : isMaxAbsolute ? (
              <span className="text-roman-stone/40 text-base">Maximální úroveň budovy.</span>
            ) : isMaxForAge ? (
              <span className="text-base text-amber-500/70">
                Maximální úroveň budovy pro tento věk sídla.
              </span>
            ) : (
              <>
                {/* Upgrade Blocked Reasons */}
                <UpgradeBlockedReasons
                  className="text-sm"
                  requires={nextLevelConfig?.requires}
                  settlementRequires={nextLevelConfig?.settlementRequires}
                  levelRequiresMet={levelRequiresMet}
                  levelSettlementRequiresMet={levelSettlementRequiresMet}
                  minPlayerAge={nextLevelConfig?.minPlayerAge}
                  levelPlayerAgeMet={levelPlayerAgeMet}
                  settlementBuildings={settlement.buildings}
                />
                {/* Upgrade Button */}
                <button
                  onClick={() => onUpgrade(occupying.id)}
                  disabled={!canUpgrade}
                  className="bg-roman-gold/10 border-roman-gold/30 text-roman-gold hover:bg-roman-gold/20 text-md w-full rounded border px-0 py-1 transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                  title={
                    slotsUsed >= maxSlots
                      ? `Stavební sloty obsazeny (${slotsUsed}/${maxSlots})`
                      : !workersOkForUpgrade
                        ? "Nedostatek volných pracovníků pro upgrade"
                        : Object.entries(upgradeCost)
                            .map(([k, v]) => `${RESOURCE_LABELS[k as ResourceKey]}: ${v}`)
                            .join(", ")
                  }
                >
                  <span className="inline-flex items-center gap-2 px-2">
                    <ChevronsUp size={36} className="-ml-1 shrink-0" />
                    <div className="flex flex-col items-start justify-start">
                      <span>Upgradovat na úroveň {occupying.level + 1}</span>
                      {/* Worker Requirements */}
                      {(() => {
                        const workerEntries = (
                          [
                            ["otroci", "Otroci"],
                            ["plebejci", "Plebejci"],
                            ["patricijove", "Patricijové"],
                          ] as const
                        ).filter(([cls]) => nextWorkers[cls] - currentWorkers[cls] > 0);
                        if (workerEntries.length === 0) return null;
                        return (
                          <span className="flex flex-wrap gap-x-1.5 text-xs">
                            {workerEntries.map(([cls, label], i, arr) => {
                              const needed = nextWorkers[cls] - currentWorkers[cls];
                              const insufficient = available[cls] < needed;
                              return (
                                <span
                                  key={cls}
                                  className={
                                    insufficient ? "text-red-400/70" : "text-roman-stone/50"
                                  }
                                >
                                  {/* {i === 0 ? "+" : ""} */}
                                  {label}: {needed}
                                  {i < arr.length - 1 ? "," : ""}
                                </span>
                              );
                            })}
                          </span>
                        );
                      })()}
                      {/* Resource Costs */}
                      {Object.keys(upgradeCost).length > 0 && (
                        <span className="text-roman-stone/50 text-xs">
                          (
                          {Object.entries(upgradeCost).map(([k, v], i, arr) => {
                            const insufficient = (resources[k as ResourceKey] ?? 0) < v;
                            return (
                              <span
                                key={k}
                                className={insufficient ? "text-red-400/70" : undefined}
                              >
                                {RESOURCE_LABELS[k as ResourceKey]}: {v}
                                {i < arr.length - 1 ? ", " : ""}
                              </span>
                            );
                          })}
                          )
                        </span>
                      )}
                    </div>
                  </span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
