import type { Settlement, SettlementBuilding } from "@/core/types/game";
import { POPULATION_CLASSES } from "@/core/utils/population";
import { BuildingImage } from "@/features/buildings/components/BuildingImage";
import { ProvidedNeeds } from "@/features/buildings/components/ProvidedNeeds";
import { getEffectiveBuildingWorkers } from "@/features/buildings/utils/buildingUtils";
import type {
  BuildingConfigEntry,
  WorkerRequirement,
} from "@/features/buildings/utils/buildingUtils";
import { getAdjacencyBonus, getNeighborEffects } from "@/features/grids/utils/adjacencyUtils";
import { formatNeighborEffects } from "@/features/grids/utils/placementLabels";
import { OperatingCostsBadge } from "@/features/operatingCosts";
import { getChangeColor } from "@/features/satisfaction/components/satisfactionColors";
import { getBuildingSatisfactionEffect } from "@/features/satisfaction/utils/satisfactionEffects";
import { ResourceBadges } from "@/shared/ui/ResourceBadges";
import { formatPercentChange } from "@/shared/utils/format";

const CLASS_LABELS = { otroci: "x otrok", plebejci: "x plebej", patricijove: "x patricij" };

function WorkersTable({ workers }: { workers: WorkerRequirement }) {
  const employedClasses = POPULATION_CLASSES.filter((cls) => workers[cls] > 0);
  if (employedClasses.length === 0) return null;

  return (
    <table className="text-roman-stone/50 mt-2 text-sm">
      <tbody>
        {employedClasses.map((cls, i) => (
          <tr key={cls}>
            <td className="pr-2">{i === 0 ? "Pracovníci:" : ""}</td>
            <td className="pr-0 text-right">{workers[cls]}</td>
            <td>{CLASS_LABELS[cls]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

interface BonusChangeProps {
  label: string;
  change: number;
  detail?: string;
}

function BonusChange({ label, change, detail }: BonusChangeProps) {
  return (
    <p className="text-roman-stone/50 text-sm">
      {label}: <span className={getChangeColor(change)}>{formatPercentChange(change)}</span>
      {detail && <span className="text-roman-stone/40 ml-1 text-xs">({detail})</span>}
    </p>
  );
}

// Jak bonus budovy mění její sousedé a spokojenost lidí; bez vlivu se nic nezobrazí
function BonusChanges({ building, settlement }: Omit<BuildingInfoProps, "config">) {
  const neighbors = getNeighborEffects(settlement, building);
  const satisfactionEffect = getBuildingSatisfactionEffect(building, settlement.satisfaction);

  return (
    <div className="mt-2">
      {neighbors.length > 0 && (
        <BonusChange
          label="Sousedství"
          change={getAdjacencyBonus(settlement, building)}
          detail={formatNeighborEffects(neighbors)}
        />
      )}
      {Math.abs(satisfactionEffect) >= 0.005 && (
        <BonusChange label="Spokojenost" change={satisfactionEffect} />
      )}
    </div>
  );
}

interface BuildingInfoProps {
  building: SettlementBuilding;
  config: BuildingConfigEntry;
  settlement: Settlement;
}

// Obrázek a základní údaje o postavené budově
export function BuildingInfo({ building, config, settlement }: BuildingInfoProps) {
  return (
    <div className="flex items-start gap-3 p-0.5">
      {/* Obrázek */}
      <div className="bg-roman-dark-lighter border-roman-stone-dark/40 h-50 w-50 shrink-0 overflow-hidden rounded border">
        <BuildingImage
          buildingKey={building.buildingKey}
          level={building.level}
          alt={config.name}
          width={56}
          height={56}
          className="h-full w-full object-cover"
        />
      </div>

      {/* Údaje */}
      <div>
        <div className="flex items-center gap-2">
          <span className="text-roman-gold text-xl font-semibold">{config.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-roman-stone/60 block py-0.5 text-xs">Úroveň {building.level}</span>
          {building.paused && (
            <span className="rounded bg-amber-900/40 px-1.5 py-0.5 text-xs text-amber-400/80">
              Pozastaveno
            </span>
          )}
          {building.damaged && (
            <span
              className="rounded bg-red-900/40 px-1.5 py-0.5 text-xs text-red-300"
              title="Budova byla poškozena při útoku a do opravy nefunguje"
            >
              Poškozeno
            </span>
          )}
        </div>
        <ResourceBadges resources={config.affects} className="mt-2" />
        <ProvidedNeeds
          buildingKey={building.buildingKey}
          level={building.level}
          className="mt-2 text-sm"
        />
        <BonusChanges building={building} settlement={settlement} />
        <WorkersTable workers={getEffectiveBuildingWorkers(config, building.level)} />
        {config.minPlayerAge && (
          <span className="text-roman-stone/45 text-[10px] leading-tight">
            Min. věk hráče: {config.minPlayerAge}
          </span>
        )}
        <OperatingCostsBadge buildingKey={building.buildingKey} level={building.level} />
      </div>
    </div>
  );
}
