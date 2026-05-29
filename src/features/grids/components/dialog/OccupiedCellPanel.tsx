import {
  getBuildingConfig,
  getBuildCost,
  canAfford,
  getMaxBuildingLevel,
  checkBuildingRequires,
  checkSettlementBuildingRequires,
  getEffectiveBuildingWorkers,
  getAvailableWorkers,
} from "@/features/buildings/utils/buildingUtils";
import { BuildingImage } from "@/features/buildings/components/BuildingImage";
import { ConstructionProgress } from "@/features/construction/components/ConstructionProgress";
import { OperatingCostsBadge } from "@/features/operatingCosts";
import { UpgradeBlockedReasons } from "@/features/buildings/components/UpgradeBlockedReasons";
import { BuildingActionButtons } from "./BuildingActionButtons";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import type { SettlementBuilding, Construction, Settlement, Resources, ResourceKey, PlayerAge } from "@/core/types/game";
import { PLAYER_AGE_ORDER } from "@/core/types/game";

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
}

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
}: OccupiedCellPanelProps) {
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
  const available = getAvailableWorkers(settlement);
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
          {(currentWorkers.otroci > 0 || currentWorkers.plebejci > 0 || currentWorkers.patricijove > 0) && (
            <span className="text-roman-stone/50 text-xs">
              Pracovníci: {[
                currentWorkers.otroci > 0 && `${currentWorkers.otroci} otr.`,
                currentWorkers.plebejci > 0 && `${currentWorkers.plebejci} pleb.`,
                currentWorkers.patricijove > 0 && `${currentWorkers.patricijove} pat.`,
              ].filter(Boolean).join(", ")}
            </span>
          )}
          <div className="flex flex-wrap gap-1 mt-0.5">
            {config.affects.map((r) => (
              <span key={r} className="text-xs text-roman-stone/50">{RESOURCE_LABELS[r]}</span>
            ))}
          </div>
          {config.minPlayerAge && (
            <span className="text-[10px] text-roman-stone/45 leading-tight">Min. věk hráče: {config.minPlayerAge}</span>
          )}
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
              onClick={() => onUpgrade(occupying.id)}
              disabled={!canUpgrade}
              className="w-full text-xs px-2 py-1.5 bg-roman-gold/10 border border-roman-gold/30 text-roman-gold hover:bg-roman-gold/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors rounded"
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
              minPlayerAge={nextLevelConfig?.minPlayerAge}
              levelPlayerAgeMet={levelPlayerAgeMet}
            />
          </>
        )}
      </div>

      {/* Akce */}
      <BuildingActionButtons
        canMoveToCity={canMoveToCity}
        canMoveToMain={canMoveToMain}
        onMove={onMove}
        onMoveToCity={onMoveToCity}
        onMoveToMain={onMoveToMain}
        onRemove={onRemove}
      />
    </div>
  );
}
