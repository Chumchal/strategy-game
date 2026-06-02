"use client";

import { useGame } from "@/core/contexts/GameContext";
import { useLocalStorage } from "@/core/hooks/useLocalStorage";
import { BUILDING_KEYS, getBuildingConfig, getAvailableWorkers, getSettlementEmployedWorkers, getMaxBuildingLevel, getMaxPerSettlement, checkBuildingRequires, checkSettlementBuildingRequires } from "@/features/buildings/utils/buildingUtils";
import type { BuildingCategory } from "@/features/buildings/utils/buildingUtils";
import { getMaxConcurrentSlots } from "@/features/construction/utils/constructionUtils";
import { BuildingCard } from "./BuildingCard";
import { CATEGORY_LABELS } from "@/shared/constants/labels";

const CATEGORY_ORDER: BuildingCategory[] = ["public", "housing", "production", "food"];

export function BuildingsCardPanel({ settlementId }: { settlementId: string }) {
  const { gameState, buildBuilding, upgradeBuilding, demolishBuilding, toggleBuildingPaused } = useGame();
  const [layoutInline, setLayoutInline] = useLocalStorage<boolean>("buildings-layout-inline", false);
  const [selectedCats, setSelectedCats] = useLocalStorage<BuildingCategory[]>("buildings-category-filter", CATEGORY_ORDER);
  if (!gameState) return null;

  const settlement = gameState.settlements.find((s) => s.id === settlementId);
  if (!settlement) return null;

  const resources = gameState.resources;
  const employed = getSettlementEmployedWorkers(settlement);
  const settlementConstructions = (gameState.constructions ?? []).filter((c) => c.settlementId === settlementId);
  const available = getAvailableWorkers(settlement, settlementConstructions);
  const slotsUsed = settlementConstructions.length;
  const maxSlots = getMaxConcurrentSlots(settlement.age);

  function toggleCat(cat: BuildingCategory) {
    setSelectedCats((prev) => {
      const next = prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat];
      return next.length === 0 ? CATEGORY_ORDER : next;
    });
  }

  let cardIndex = 0;

  return (
    <div className="flex flex-col gap-3">
      {/* Přehled pracovníků */}
      <div className="flex items-center gap-1.5 pt-2 px-2 text-xs text-roman-stone/50">
        <span>Pracovníci:</span>
        <span>otr. {employed.otroci}/{settlement.population.otroci}</span>
        <span>·</span>
        <span>pleb. {employed.plebejci}/{settlement.population.plebejci}</span>
        <span>·</span>
        <span>pat. {employed.patricijove}/{settlement.population.patricijove}</span>
      </div>

      {/* Filtry kategorií a přepínač rozložení */}
      <div className="flex items-center gap-2 flex-wrap px-2">
        <div className="flex items-center gap-1">
          {CATEGORY_ORDER.map((cat) => {
            const active = selectedCats.includes(cat);
            return (
              <button
                key={cat}
                onClick={() => toggleCat(cat)}
                className={`text-xs px-2 py-0.5 border transition-colors ${
                  active
                    ? "border-roman-gold/40 text-roman-stone/80"
                    : "border-roman-stone-dark/30 text-roman-stone/35 hover:text-roman-stone/60"
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>
        <button
          onClick={() => setLayoutInline((v) => !v)}
          title={layoutInline ? "Přepnout na zobrazení po řádcích" : "Přepnout na zobrazení vedle sebe"}
          className="text-xs px-2 py-0.5 border border-roman-stone-dark/40 text-roman-stone/50 hover:text-roman-stone/80 hover:border-roman-stone-dark/70 transition-colors"
        >
          {layoutInline ? "↓ Řádky" : "→ Vedle sebe"}
        </button>
      </div>

      {/* Mřížka karet budov seskupená dle kategorie */}
      <div className={layoutInline ? "p-4 flex flex-row justify-between flex-wrap gap-x-6 gap-y-4" : "flex flex-col gap-4"}>
        {CATEGORY_ORDER.filter((cat) => selectedCats.includes(cat)).map((cat) => {
          const catKeys = BUILDING_KEYS.filter((key) => getBuildingConfig(key)?.category === cat);
          const cards = catKeys.map((key) => {
            const config = getBuildingConfig(key);
            if (!config) return null;
            // Budova nedostupná pro aktuální věk sídla nebo hráče — přeskočit
            const maxLevel = getMaxBuildingLevel(config, settlement.age, gameState.age);
            if (maxLevel === 0) return null;
            // Budova nesplňuje prerequisites — přeskočit
            if (!checkBuildingRequires(config.requires, settlement.buildings)) return null;
            if (!checkSettlementBuildingRequires(config.settlementRequires, settlement.buildings)) return null;
            const instances = settlement.buildings.filter((b) => b.buildingKey === key);
            const maxPerSettlement = getMaxPerSettlement(config, settlement.age);

            const buildingConstructions = settlementConstructions.filter((c) => c.buildingKey === key);
            const currentIndex = cardIndex++;
            return (
              <BuildingCard
                key={key}
                buildingKey={key}
                config={config}
                instances={instances}
                resources={resources}
                available={available}
                maxLevel={maxLevel}
                maxPerSettlement={maxPerSettlement}
                activeConstructions={buildingConstructions}
                slotsUsed={slotsUsed}
                maxSlots={maxSlots}
                index={currentIndex}
                settlementBuildings={settlement.buildings}
                playerAge={gameState.age}
                onBuild={() => buildBuilding(settlementId, key)}
                onUpgrade={(id) => upgradeBuilding(settlementId, id)}
                onDemolish={(id) => demolishBuilding(settlementId, id)}
                onTogglePaused={(id) => toggleBuildingPaused(settlementId, id)}
              />
            );
          });

          const validCards = cards.filter(Boolean);
          if (validCards.length === 0) return null;

          return (
            <div key={cat} className="flex flex-col gap-2">
              <h4 className="text-roman-stone/50 text-xs uppercase tracking-wider">{CATEGORY_LABELS[cat]}</h4>
              <div className="flex flex-row flex-wrap gap-3">
                {validCards}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
