import { CATEGORY_ORDER, getBuildingConfig } from "@/features/buildings/utils/buildingUtils";
import { BuildingEntry } from "@/features/buildings/components/BuildingEntry";
import type { PlacementPreview } from "@/features/grids/utils/adjacencyUtils";
import { CATEGORY_LABELS } from "@/shared/constants/labels";
import type { Resources, SettlementBuilding } from "@/core/types/game";
import type { WorkerRequirement } from "@/features/buildings/utils/buildingUtils";

// Props záložky pro stavbu nových budov
interface BuildTabNewProps {
  offeredKeys: string[];
  resources: Resources;
  settlementBuildings: SettlementBuilding[];
  available: WorkerRequirement;
  slotsUsed: number;
  maxSlots: number;
  getRemainingCount: (key: string) => number;
  getPlacement: (key: string) => PlacementPreview;
  onBuild: (key: string) => void;
}

/**
 * Záložka pro výběr a stavbu nové budovy v buňce gridu. Budovy jsou seskupeny podle kategorie,
 * u každé jsou zobrazeny náklady, požadavky na pracovníky a nesplněné předpoklady — červeně to, co hráči chybí.
 * @param {BuildTabNewProps} props - Nabízené budovy, zdroje, pracovníci, stavební sloty a callback pro zahájení stavby.
 * @returns {JSX.Element} - Seznam budov rozdělený do kategorií, nebo zpráva o nedostupnosti.
 */
export function BuildTabNew({
  offeredKeys,
  resources,
  settlementBuildings,
  available,
  slotsUsed,
  maxSlots,
  getRemainingCount,
  getPlacement,
  onBuild,
}: BuildTabNewProps) {
  const cols = CATEGORY_ORDER.map((cat) => ({
    cat,
    keys: offeredKeys.filter((k) => getBuildingConfig(k)?.category === cat),
  })).filter(({ keys }) => keys.length > 0);

  if (cols.length === 0) {
    return (
      <p className="text-roman-stone/40 py-3 text-center text-xs">
        Žádná budova není dostupná pro tuto buňku.
      </p>
    );
  }

  return (
    <div className="flex flex-row gap-3">
      {cols.map(({ cat, keys }) => (
        <div key={cat} className="flex max-w-[calc(100vw/7)] min-w-37.5 flex-col gap-1.5">
          {/* Category Label */}
          <p className="text-roman-stone/40 border-roman-stone-dark/30 border-b pb-1 text-base tracking-wider uppercase">
            {CATEGORY_LABELS[cat]}
          </p>
          {/* Building List in category */}
          {keys.map((key) => (
            <BuildingEntry
              key={key}
              buildingKey={key}
              resources={resources}
              settlementBuildings={settlementBuildings}
              available={available}
              slotsUsed={slotsUsed}
              maxSlots={maxSlots}
              remainingCount={getRemainingCount(key)}
              placement={getPlacement(key)}
              onBuild={onBuild}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
