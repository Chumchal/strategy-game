import { getBuildingConfig } from "@/features/buildings/utils/buildingUtils";
import { BuildingImage } from "@/features/buildings/components/BuildingImage";
import { CATEGORY_LABELS } from "@/shared/constants/labels";
import type { SettlementBuilding } from "@/core/types/game";

const CATEGORY_ORDER = ["food", "production", "housing", "public"] as const;

interface BuildTabExistingProps {
  unpositioned: SettlementBuilding[];
  onPlace: (buildingId: string) => void;
}

export function BuildTabExisting({ unpositioned, onPlace }: BuildTabExistingProps) {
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
                onClick={() => onPlace(b.id)}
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
}
