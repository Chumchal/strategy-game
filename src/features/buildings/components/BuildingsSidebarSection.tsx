"use client";

import { useState, useEffect } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { useLocalStorage } from "@/core/hooks/useLocalStorage";
import {
  BUILDING_KEYS,
  getBuildingConfig,
  getMaxBuildingLevel,
  getMaxPerSettlement,
  checkBuildingRequires,
  checkSettlementBuildingRequires,
  getAvailableWorkers,
} from "@/features/buildings/utils/buildingUtils";
import { useBuildPlacement } from "@/features/buildings/contexts/BuildPlacementContext";
import { isBuildingAllowedInGrid } from "@/features/grids/utils/gridCellUtils";
import { BuildingEntry } from "@/features/buildings/components/BuildingEntry";
import { CATEGORY_LABELS } from "@/shared/constants/labels";
import type { Resources, GridId } from "@/core/types/game";
import type { WorkerRequirement } from "@/features/buildings/utils/buildingUtils";

const CATEGORY_ORDER = ["food", "production", "housing", "public"] as const;
type CategoryKey = (typeof CATEGORY_ORDER)[number];

const SIDEBAR_WIDTH = 280;
const FLYOUT_WIDTH = 300;
const HEADER_HEIGHT = 64;

// ── Category Icons ──────────────────────────────────────────────────────────

function FoodCategoryIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <line
        x1="12"
        y1="20"
        x2="12"
        y2="11"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <ellipse cx="12" cy="7.5" rx="2" ry="3.5" fill="currentColor" />
      <ellipse
        cx="8.5"
        cy="9.5"
        rx="1.6"
        ry="3"
        fill="currentColor"
        opacity="0.8"
        transform="rotate(-25 8.5 9.5)"
      />
      <ellipse
        cx="15.5"
        cy="9.5"
        rx="1.6"
        ry="3"
        fill="currentColor"
        opacity="0.8"
        transform="rotate(25 15.5 9.5)"
      />
      <path
        d="M8.5 17.5 Q12 16 15.5 17.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ProductionCategoryIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <g transform="rotate(-45 12 12)">
        <rect x="7" y="2" width="10" height="5" rx="1" fill="currentColor" />
        <rect x="11" y="7" width="2" height="15" rx="1" fill="currentColor" />
      </g>
    </svg>
  );
}

function HousingCategoryIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M3 11 L12 3 L21 11" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="4" y="11" width="16" height="10" fill="currentColor" opacity="0.7" />
      <rect x="6" y="11" width="2" height="10" fill="currentColor" />
      <rect x="16" y="11" width="2" height="10" fill="currentColor" />
      <rect x="10" y="16" width="4" height="5" fill="currentColor" opacity="0.45" />
    </svg>
  );
}

function PublicCategoryIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M1 9 L12 3 L23 9Z" fill="currentColor" />
      <rect x="2" y="9" width="20" height="2" fill="currentColor" />
      <rect x="3.5" y="11" width="2.5" height="10" fill="currentColor" />
      <rect x="10.75" y="11" width="2.5" height="10" fill="currentColor" />
      <rect x="18" y="11" width="2.5" height="10" fill="currentColor" />
      <rect x="2" y="21" width="20" height="1.5" fill="currentColor" />
    </svg>
  );
}

const CATEGORY_ICONS = {
  food: FoodCategoryIcon,
  production: ProductionCategoryIcon,
  housing: HousingCategoryIcon,
  public: PublicCategoryIcon,
};

// ── Category Flyout ─────────────────────────────────────────────────────────

interface CategoryFlyoutProps {
  category: CategoryKey;
  buildingKeys: string[];
  resources: Resources;
  available: WorkerRequirement;
  onBuild: (key: string) => void;
  onClose: () => void;
}

function CategoryFlyout({
  category,
  buildingKeys,
  resources,
  available,
  onBuild,
  onClose,
}: CategoryFlyoutProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <>
      {/* Backdrop — nezakrývá sidebar, aby tlačítka kategorií zůstala klikatelná */}
      <div
        className="fixed top-0 right-0 bottom-0 z-40"
        style={{ left: SIDEBAR_WIDTH }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="bg-roman-dark-lighter border-roman-stone-dark/40 fixed bottom-0 z-50 flex flex-col border-r shadow-2xl"
        style={{ left: SIDEBAR_WIDTH, width: FLYOUT_WIDTH, top: HEADER_HEIGHT }}
      >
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
              <BuildingEntry
                key={key}
                buildingKey={key}
                resources={resources}
                available={available}
                slotsUsed={0}
                maxSlots={99}
                onBuild={onBuild}
              />
            ))
          )}
        </div>
      </div>
    </>
  );
}

// ── Buildings Content ───────────────────────────────────────────────────────

function BuildingsContent() {
  const { gameState, selectedSettlement } = useGame();
  const { setPendingBuildKey } = useBuildPlacement();
  const [gridView] = useLocalStorage<GridId>("grid-view-mode", "main");
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey | null>(null);

  if (!gameState || !selectedSettlement) return null;

  const settlement = gameState.settlements.find((s) => s.id === selectedSettlement.id);
  if (!settlement) return null;

  const constructions = (gameState.constructions ?? []).filter(
    (c) => c.settlementId === settlement.id
  );
  const available = getAvailableWorkers(settlement, constructions);

  const availableKeys = BUILDING_KEYS.filter((key) => {
    const config = getBuildingConfig(key);
    if (!config) return false;
    if (getMaxBuildingLevel(config, settlement.age) === 0) return false;
    if (!checkBuildingRequires(config.requires, settlement.buildings)) return false;
    if (!checkSettlementBuildingRequires(config.settlementRequires, settlement.buildings))
      return false;
    if (!isBuildingAllowedInGrid(key, gridView)) return false;
    const inProgress = constructions.filter(
      (c) => c.buildingKey === key && c.type === "build"
    ).length;
    const count = settlement.buildings.filter((b) => b.buildingKey === key).length + inProgress;
    if (count >= getMaxPerSettlement(config, settlement.age)) return false;
    return true;
  });

  const keysByCategory = Object.fromEntries(
    CATEGORY_ORDER.map((cat) => [
      cat,
      availableKeys.filter((k) => getBuildingConfig(k)?.category === cat),
    ])
  ) as Record<CategoryKey, string[]>;

  function handleBuild(key: string) {
    setPendingBuildKey(key);
    setSelectedCategory(null);
  }

  function handleCategoryClick(cat: CategoryKey) {
    setSelectedCategory(selectedCategory === cat ? null : cat);
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-2 p-3">
        {CATEGORY_ORDER.map((cat) => {
          const Icon = CATEGORY_ICONS[cat];
          const count = keysByCategory[cat].length;
          const isSelected = selectedCategory === cat;
          const hasBuildings = count > 0;

          return (
            <button
              key={cat}
              onClick={() => handleCategoryClick(cat)}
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
              <span className="text-center text-[11px] leading-tight">{CATEGORY_LABELS[cat]}</span>
              {hasBuildings && (
                <span
                  className={`text-[10px] ${isSelected ? "text-roman-gold/70" : "text-roman-stone/40"}`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {selectedCategory !== null && (
        <CategoryFlyout
          category={selectedCategory}
          buildingKeys={keysByCategory[selectedCategory]}
          resources={gameState.resources}
          available={available}
          onBuild={handleBuild}
          onClose={() => setSelectedCategory(null)}
        />
      )}
    </>
  );
}

// ── Exported section ────────────────────────────────────────────────────────

export function BuildingsSidebarSection() {
  const [isOpen, setIsOpen] = useState(true);
  const [viewMode] = useLocalStorage<"cards" | "grid">("buildings-view-mode", "cards");
  const { selectedSettlement } = useGame();

  if (!selectedSettlement || viewMode !== "grid") return null;

  return (
    <div className="border-roman-stone-dark/40 border-b">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="text-roman-stone hover:bg-roman-stone/5 flex w-full items-center justify-between px-4 py-3 text-xs tracking-wider uppercase transition-colors"
      >
        <span>Budovy</span>
        <span className="text-roman-stone/50">{isOpen ? "▾" : "▸"}</span>
      </button>
      {isOpen && <BuildingsContent />}
    </div>
  );
}
