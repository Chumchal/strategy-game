"use client";

import type { Resources, SettlementBuilding } from "@/core/types/game";
import { useEscapeKey } from "@/core/hooks/useEscapeKey";
import { BuildingEntry } from "@/features/buildings/components/BuildingEntry";
import type { BuildingCategory, WorkerRequirement } from "@/features/buildings/utils/buildingUtils";
import { CATEGORY_LABELS } from "@/shared/constants/labels";
import { SidebarFlyout } from "@/shared/layout/SidebarFlyout";

const FLYOUT_WIDTH = 300;

interface CategoryFlyoutProps {
  category: BuildingCategory;
  buildingKeys: string[];
  resources: Resources;
  settlementBuildings: SettlementBuilding[];
  available: WorkerRequirement;
  getRemainingCount: (key: string) => number;
  onBuild: (key: string) => void;
  onClose: () => void;
}

// Nabídka budov jedné kategorie vysunutá vedle postranního panelu
export function CategoryFlyout({
  category,
  buildingKeys,
  resources,
  settlementBuildings,
  available,
  getRemainingCount,
  onBuild,
  onClose,
}: CategoryFlyoutProps) {
  useEscapeKey(onClose);

  return (
    <SidebarFlyout width={FLYOUT_WIDTH} onClose={onClose}>
      <div className="border-roman-stone-dark/40 flex shrink-0 items-center justify-between border-b px-4 py-3">
        <h3 className="text-roman-stone text-xs font-semibold tracking-wider uppercase">
          {CATEGORY_LABELS[category]}
        </h3>
        <button
          onClick={onClose}
          className="text-roman-stone/50 hover:text-roman-stone text-xl leading-none transition-colors"
          aria-label="Zavřít"
        >
          ×
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-2">
        {buildingKeys.length === 0 ? (
          <p className="text-roman-stone/40 py-4 text-center text-xs">
            Žádná budova není dostupná.
          </p>
        ) : (
          buildingKeys.map((key) => (
            // Obsazené stavební sloty výběr budovy neblokují
            <BuildingEntry
              key={key}
              buildingKey={key}
              resources={resources}
              settlementBuildings={settlementBuildings}
              available={available}
              slotsUsed={0}
              maxSlots={99}
              remainingCount={getRemainingCount(key)}
              onBuild={onBuild}
            />
          ))
        )}
      </div>
    </SidebarFlyout>
  );
}
