"use client";

import { useCostDiscount } from "@/features/townHall/hooks/useCostDiscount";
import type { Construction, PlayerAge, Resources, SettlementBuilding } from "@/core/types/game";
import { BuildingImage } from "@/features/buildings/components/BuildingImage";
import { MissingRequirements } from "@/features/buildings/components/MissingRequirements";
import { ProvidedNeeds } from "@/features/buildings/components/ProvidedNeeds";
import {
  formatBuildingRequirement,
  getMissingRequirements,
} from "@/features/buildings/utils/buildingLabels";
import { getUpgradeStatus } from "@/features/buildings/utils/buildingUtils";
import type {
  BuildingConfigEntry,
  WorkerRequirement,
} from "@/features/buildings/utils/buildingUtils";
import { ConstructionProgress } from "@/features/construction/components/ConstructionProgress";
import { getInstanceConstruction } from "@/features/construction/utils/constructionUtils";
import { OperatingCostsBadge } from "@/features/operatingCosts";
import { ResourceBadges } from "@/shared/ui/ResourceBadges";
import { BuildButton } from "./BuildButton";
import { BuildingInstanceRow } from "./BuildingInstanceRow";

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
  onDemolish: (instanceId: string) => void;
  onTogglePaused: (instanceId: string) => void;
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
  onDemolish,
  onTogglePaused,
}: BuildingCardProps) {
  const costDiscount = useCostDiscount();
  const buildConstructions = activeConstructions.filter((c) => c.type === "build");
  const buildConstruction = buildConstructions.at(0);
  const count = instances.length + buildConstructions.length;
  const isFull = count >= maxPerSettlement;
  const missing = getMissingRequirements(config, settlementBuildings);
  const isUnlocked = missing.length === 0;

  // Pro zobrazení obrázku použijeme úroveň nejvyšší existující instance, nebo 1 pokud žádná není
  const displayLevel = instances.length > 0 ? Math.max(...instances.map((i) => i.level)) : 1;

  return (
    <div
      className="bg-roman-dark-lighter border-roman-stone-dark/40 animate-building-card-enter flex flex-row border"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {/* Levá sekce – obrázek budovy */}
      <div className="bg-roman-dark border-roman-stone-dark/40 flex w-30 shrink-0 items-center justify-center border-r">
        <BuildingImage
          buildingKey={buildingKey}
          level={displayLevel}
          alt={config.name}
          width={80}
          height={80}
          className="h-full w-full object-cover"
        />
      </div>

      {/* Střední sekce – info */}
      <div className="flex w-60 shrink-0 flex-col gap-1.5 p-3">
        {/* Název a počet */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-roman-gold text-sm font-semibold">{config.name}</span>
          <span
            className={`shrink-0 rounded px-1.5 py-0.5 text-xs ${isFull ? "bg-red-900/40 text-red-400" : "bg-roman-stone-dark/40 text-roman-stone/70"}`}
          >
            {count}/{maxPerSettlement}
          </span>
        </div>

        {/* Popis */}
        <p className="text-roman-stone/60 text-xs leading-snug">{config.description}</p>

        {/* Ovlivňované suroviny */}
        <ResourceBadges resources={config.affects} />

        {/* Potřeby, které budova zajišťuje */}
        <ProvidedNeeds buildingKey={buildingKey} level={displayLevel} />

        {/* Provozní náklady */}
        <OperatingCostsBadge buildingKey={buildingKey} level={displayLevel} />

        {/* Min. věk hráče */}
        {config.minPlayerAge && (
          <span className="text-roman-stone/45 text-[10px] leading-tight">
            Vyžaduje věk hráče: {config.minPlayerAge}
          </span>
        )}

        {/* Podmínky na budovy v sídle: nesplněné červeně, splněné jen pro informaci */}
        <MissingRequirements reasons={missing} />
        {isUnlocked && config.settlementRequires && config.settlementRequires.length > 0 && (
          <div className="flex flex-col gap-0.5">
            {config.settlementRequires.map(
              ({ buildingKey: reqKey, minCount = 1, minLevel = 1 }) => (
                <span key={reqKey} className="text-roman-stone/45 text-[10px] leading-tight">
                  Vyžaduje: {formatBuildingRequirement(reqKey, minCount, minLevel)}
                </span>
              )
            )}
          </div>
        )}

        {/* Tlačítko stavby nebo průběh stavby */}
        <div className="mt-auto pt-1">
          {buildConstruction ? (
            <ConstructionProgress construction={buildConstruction} label="Staví se" />
          ) : (
            <BuildButton
              buildingKey={buildingKey}
              config={config}
              resources={resources}
              available={available}
              isUnlocked={isUnlocked}
              isFull={isFull}
              slotsUsed={slotsUsed}
              maxSlots={maxSlots}
              onBuild={onBuild}
            />
          )}
        </div>
      </div>

      {/* Pravá sekce – upgrade existujících instancí */}
      <div className="border-roman-stone-dark/40 flex w-40 shrink-0 flex-col gap-2 border-l p-3">
        {instances.map((building) => {
          const upgradeConstruction = getInstanceConstruction(activeConstructions, building.id);
          const status = getUpgradeStatus({
            building,
            config,
            maxLevel,
            settlementBuildings,
            resources,
            available,
            isUpgrading: upgradeConstruction !== undefined,
            hasFreeSlot: slotsUsed < maxSlots,
            playerAge,
            costDiscount,
          });
          return (
            <BuildingInstanceRow
              key={building.id}
              building={building}
              status={status}
              upgradeConstruction={upgradeConstruction}
              settlementBuildings={settlementBuildings}
              slotsUsed={slotsUsed}
              maxSlots={maxSlots}
              onUpgrade={() => onUpgrade(building.id)}
              onDemolish={() => onDemolish(building.id)}
              onTogglePaused={() => onTogglePaused(building.id)}
            />
          );
        })}
      </div>
    </div>
  );
}
