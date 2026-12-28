"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { useLocalStorage } from "@/core/hooks/useLocalStorage";
import type { GridId } from "@/core/types/game";
import { useBuildPlacement } from "@/features/buildings/contexts/BuildPlacementContext";
import {
  CATEGORY_ORDER,
  getAvailableWorkers,
  getBuildingConfig,
  getOfferedBuildingKeys,
  getRemainingBuildCount,
  isBuildingUnlocked,
} from "@/features/buildings/utils/buildingUtils";
import type { BuildingCategory } from "@/features/buildings/utils/buildingUtils";
import { getSettlementConstructions } from "@/features/construction/utils/constructionUtils";
import { isBuildingAllowedInGrid } from "@/features/grids/utils/gridCellUtils";
import { CATEGORY_LABELS } from "@/shared/constants/labels";
import { AccordionSection } from "@/shared/ui/AccordionSection";
import { CategoryFlyout } from "./CategoryFlyout";
import { CATEGORY_ICONS } from "./CategoryIcons";

interface CategoryButtonProps {
  category: BuildingCategory;
  // Počet odemčených budov; zobrazí se, jen pokud má kategorie co nabídnout
  unlockedCount: number;
  hasBuildings: boolean;
  isSelected: boolean;
  onClick: () => void;
}

function CategoryButton({
  category,
  unlockedCount,
  hasBuildings,
  isSelected,
  onClick,
}: CategoryButtonProps) {
  const Icon = CATEGORY_ICONS[category];

  return (
    <button
      onClick={onClick}
      disabled={!hasBuildings}
      className={[
        "flex flex-col items-center gap-1.5 rounded border px-2 py-3 transition-colors",
        isSelected
          ? "ring-roman-gold bg-roman-gold/10 border-roman-gold/40 text-roman-gold ring-1"
          : hasBuildings
            ? "border-roman-stone-dark/30 hover:border-roman-stone-dark/60 hover:bg-roman-stone/5 text-roman-stone/70"
            : "border-roman-stone-dark/20 text-roman-stone/30 cursor-not-allowed opacity-40",
      ].join(" ")}
    >
      <Icon className="h-7 w-7" />
      <span className="text-center text-[11px] leading-tight">{CATEGORY_LABELS[category]}</span>
      {hasBuildings && (
        <span
          className={`text-[10px] ${isSelected ? "text-roman-gold/70" : "text-roman-stone/40"}`}
        >
          {unlockedCount}
        </span>
      )}
    </button>
  );
}

function BuildingsContent() {
  const { gameState, selectedSettlement } = useGame();
  const { setPendingBuildKey } = useBuildPlacement();
  const [gridView] = useLocalStorage<GridId>("grid-view-mode", "main");
  const [selectedCategory, setSelectedCategory] = useState<BuildingCategory | null>(null);

  if (!gameState || !selectedSettlement) return null;

  const constructions = getSettlementConstructions(
    gameState.constructions ?? [],
    selectedSettlement.id
  );
  const offeredKeys = getOfferedBuildingKeys(
    selectedSettlement,
    constructions,
    gameState.age
  ).filter((key) => isBuildingAllowedInGrid(key, gridView));
  const getCategoryKeys = (category: BuildingCategory) =>
    offeredKeys.filter((key) => getBuildingConfig(key)?.category === category);
  const countUnlocked = (keys: string[]) =>
    keys.filter((key) => {
      const config = getBuildingConfig(key);
      return config && isBuildingUnlocked(config, selectedSettlement.buildings);
    }).length;

  function handleBuild(key: string) {
    setPendingBuildKey(key);
    setSelectedCategory(null);
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-2 p-3">
        {CATEGORY_ORDER.map((category) => {
          const keys = getCategoryKeys(category);
          return (
            <CategoryButton
              key={category}
              category={category}
              unlockedCount={countUnlocked(keys)}
              hasBuildings={keys.length > 0}
              isSelected={selectedCategory === category}
              onClick={() => setSelectedCategory(selectedCategory === category ? null : category)}
            />
          );
        })}
      </div>

      {selectedCategory !== null && (
        <CategoryFlyout
          category={selectedCategory}
          buildingKeys={getCategoryKeys(selectedCategory)}
          resources={gameState.resources}
          settlementBuildings={selectedSettlement.buildings}
          available={getAvailableWorkers(selectedSettlement, constructions)}
          getRemainingCount={(key) =>
            getRemainingBuildCount(key, selectedSettlement, constructions)
          }
          onBuild={handleBuild}
          onClose={() => setSelectedCategory(null)}
        />
      )}
    </>
  );
}

// Nabídka staveb v postranním panelu; zobrazuje se jen u mřížky
export function BuildingsSidebarSection() {
  const [viewMode] = useLocalStorage<"cards" | "grid">("buildings-view-mode", "cards");
  const { selectedSettlement } = useGame();

  return (
    <AccordionSection title="Budovy" isHidden={!selectedSettlement || viewMode !== "grid"}>
      <BuildingsContent />
    </AccordionSection>
  );
}
