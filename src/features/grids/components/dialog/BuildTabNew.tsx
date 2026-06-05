import { getBuildingConfig } from "@/features/buildings/utils/buildingUtils";
import { BuildingEntry } from "@/features/buildings/components/BuildingEntry";
import { CATEGORY_LABELS } from "@/shared/constants/labels";
import type { Resources } from "@/core/types/game";
import type { WorkerRequirement } from "@/features/buildings/utils/buildingUtils";

const CATEGORY_ORDER = ["food", "production", "housing", "public"] as const;

// Props záložky pro stavbu nových budov
interface BuildTabNewProps {
  buildableKeys: string[];
  resources: Resources;
  available: WorkerRequirement;
  slotsUsed: number;
  maxSlots: number;
  onBuild: (key: string) => void;
}

/**
 * Záložka pro výběr a stavbu nové budovy v buňce gridu. Budovy jsou seskupeny podle kategorie,
 * u každé jsou zobrazeny náklady a požadavky na pracovníky — červeně pokud hráč nemá dostatek.
 * @param {BuildTabNewProps} props - Dostupné budovy, zdroje, pracovníci, stavební sloty a callback pro zahájení stavby.
 * @returns {JSX.Element} - Seznam budov rozdělený do kategorií, nebo zpráva o nedostupnosti.
 */
export function BuildTabNew({
  buildableKeys,
  resources,
  available,
  slotsUsed,
  maxSlots,
  onBuild,
}: BuildTabNewProps) {
  const cols = CATEGORY_ORDER.map((cat) => ({
    cat,
    keys: buildableKeys.filter((k) => getBuildingConfig(k)?.category === cat),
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
              available={available}
              slotsUsed={slotsUsed}
              maxSlots={maxSlots}
              onBuild={onBuild}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
