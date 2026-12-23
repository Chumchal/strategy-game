import { CATEGORY_ORDER, getBuildingConfig } from "@/features/buildings/utils/buildingUtils";
import { BuildingImage } from "@/features/buildings/components/BuildingImage";
import { PlacementBonus } from "@/features/grids/components/PlacementBonus";
import type { PlacementPreview } from "@/features/grids/utils/adjacencyUtils";
import { CATEGORY_LABELS } from "@/shared/constants/labels";
import type { SettlementBuilding } from "@/core/types/game";

interface BuildTabExistingProps {
  unpositioned: SettlementBuilding[];
  getPlacement: (key: string, buildingId: string) => PlacementPreview;
  onPlace: (buildingId: string) => void;
}

export function BuildTabExisting({ unpositioned, getPlacement, onPlace }: BuildTabExistingProps) {
  const cols = CATEGORY_ORDER.map((cat) => ({
    cat,
    buildings: unpositioned.filter((b) => getBuildingConfig(b.buildingKey)?.category === cat),
  })).filter(({ buildings }) => buildings.length > 0);

  if (cols.length === 0) {
    return (
      <p className="text-roman-stone/40 py-3 text-center text-xs">
        Žádná existující budova není dostupná pro umístění.
      </p>
    );
  }

  return (
    <div className="flex flex-row gap-3">
      {cols.map(({ cat, buildings }) => (
        <div key={cat} className="flex min-w-37.5 flex-col gap-1.5">
          <p className="text-roman-stone/40 border-roman-stone-dark/30 border-b pb-1 text-[10px] tracking-wider uppercase">
            {CATEGORY_LABELS[cat]}
          </p>
          {buildings.map((b) => {
            const config = getBuildingConfig(b.buildingKey);
            if (!config) return null;
            return (
              <div
                key={b.id}
                onClick={() => onPlace(b.id)}
                className="bg-roman-dark-lighter border-roman-stone-dark/30 hover:border-roman-gold/50 hover:bg-roman-dark flex cursor-pointer items-center gap-2 rounded border p-1.5 transition-colors"
              >
                <div className="h-7 w-7 shrink-0 overflow-hidden rounded">
                  <BuildingImage
                    buildingKey={b.buildingKey}
                    level={b.level}
                    alt={config.name}
                    width={28}
                    height={28}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-roman-stone/80 truncate text-xs font-semibold">
                    {config.name}
                  </p>
                  <p className="text-roman-stone/40 text-[10px]">Úr. {b.level}</p>
                  <PlacementBonus preview={getPlacement(b.buildingKey, b.id)} />
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
