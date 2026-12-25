"use client";

import { useGame } from "@/core/contexts/GameContext";
import { useLocalStorage } from "@/core/hooks/useLocalStorage";
import {
  getAvailableWorkers,
  getBuildingConfig,
  getBuildingKeysForAge,
  getMaxBuildingLevel,
  getMaxPerSettlement,
  getSettlementEmployedWorkers,
} from "@/features/buildings/utils/buildingUtils";
import type { BuildingCategory } from "@/features/buildings/utils/buildingUtils";
import {
  getMaxConcurrentSlots,
  getSettlementConstructions,
} from "@/features/construction/utils/constructionUtils";
import { CATEGORY_LABELS } from "@/shared/constants/labels";
import { BuildingCard } from "./BuildingCard";

// Karty záměrně začínají veřejnými budovami, na rozdíl od nabídek staveb
const CATEGORY_ORDER: BuildingCategory[] = ["military", "public", "housing", "production", "food"];

export function BuildingsCardPanel({ settlementId }: { settlementId: string }) {
  const { gameState, buildBuilding, upgradeBuilding, demolishBuilding, toggleBuildingPaused } =
    useGame();
  const [layoutInline, setLayoutInline] = useLocalStorage<boolean>(
    "buildings-layout-inline",
    false
  );
  const [selectedCats, setSelectedCats] = useLocalStorage<BuildingCategory[]>(
    "buildings-category-filter",
    CATEGORY_ORDER
  );
  if (!gameState) return null;

  const settlement = gameState.settlements.find((s) => s.id === settlementId);
  if (!settlement) return null;

  const employed = getSettlementEmployedWorkers(settlement);
  const settlementConstructions = getSettlementConstructions(
    gameState.constructions ?? [],
    settlementId
  );
  const available = getAvailableWorkers(settlement, settlementConstructions);
  const slotsUsed = settlementConstructions.length;
  const maxSlots = getMaxConcurrentSlots(settlement.age);

  function toggleCat(cat: BuildingCategory) {
    setSelectedCats((prev) => {
      const next = prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat];
      return next.length === 0 ? CATEGORY_ORDER : next;
    });
  }

  // Budovy vybraných kategorií pro aktuální věk; prázdné kategorie se nezobrazují
  const buildingKeys = getBuildingKeysForAge(settlement, gameState.age);
  const sections = CATEGORY_ORDER.filter((cat) => selectedCats.includes(cat))
    .map((category) => ({
      category,
      buildings: buildingKeys.flatMap((key) => {
        const config = getBuildingConfig(key);
        return config?.category === category ? [{ key, config }] : [];
      }),
    }))
    .filter(({ buildings }) => buildings.length > 0);

  // Pořadí karty napříč kategoriemi určuje zpoždění její animace
  const visibleKeys = sections.flatMap(({ buildings }) => buildings.map(({ key }) => key));

  return (
    <div className="flex flex-col gap-3">
      {/* Přehled pracovníků */}
      <div className="text-roman-stone/50 flex items-center gap-1.5 px-2 pt-2 text-xs">
        <span>Pracovníci:</span>
        <span>
          otr. {employed.otroci}/{settlement.population.otroci}
        </span>
        <span>·</span>
        <span>
          pleb. {employed.plebejci}/{settlement.population.plebejci}
        </span>
        <span>·</span>
        <span>
          pat. {employed.patricijove}/{settlement.population.patricijove}
        </span>
      </div>

      {/* Filtry kategorií a přepínač rozložení */}
      <div className="flex flex-wrap items-center gap-2 px-2">
        <div className="flex items-center gap-1">
          {CATEGORY_ORDER.map((cat) => {
            const active = selectedCats.includes(cat);
            return (
              <button
                key={cat}
                onClick={() => toggleCat(cat)}
                className={`border px-2 py-0.5 text-xs transition-colors ${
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
          title={
            layoutInline ? "Přepnout na zobrazení po řádcích" : "Přepnout na zobrazení vedle sebe"
          }
          className="border-roman-stone-dark/40 text-roman-stone/50 hover:text-roman-stone/80 hover:border-roman-stone-dark/70 border px-2 py-0.5 text-xs transition-colors"
        >
          {layoutInline ? "↓ Řádky" : "→ Vedle sebe"}
        </button>
      </div>

      {/* Mřížka karet budov seskupená dle kategorie */}
      <div
        className={
          layoutInline
            ? "flex flex-row flex-wrap justify-between gap-x-6 gap-y-4 p-4"
            : "flex flex-col gap-4"
        }
      >
        {sections.map(({ category, buildings }) => (
          <div key={category} className="flex flex-col gap-2">
            <h4 className="text-roman-stone/50 text-xs tracking-wider uppercase">
              {CATEGORY_LABELS[category]}
            </h4>
            <div className="flex flex-row flex-wrap gap-3">
              {buildings.map(({ key, config }) => (
                <BuildingCard
                  key={key}
                  buildingKey={key}
                  config={config}
                  instances={settlement.buildings.filter((b) => b.buildingKey === key)}
                  resources={gameState.resources}
                  available={available}
                  maxLevel={getMaxBuildingLevel(config, settlement.age, gameState.age)}
                  maxPerSettlement={getMaxPerSettlement(config, settlement.age)}
                  activeConstructions={settlementConstructions.filter((c) => c.buildingKey === key)}
                  slotsUsed={slotsUsed}
                  maxSlots={maxSlots}
                  index={visibleKeys.indexOf(key)}
                  settlementBuildings={settlement.buildings}
                  playerAge={gameState.age}
                  onBuild={() => buildBuilding(settlementId, key)}
                  onUpgrade={(id) => upgradeBuilding(settlementId, id)}
                  onDemolish={(id) => demolishBuilding(settlementId, id)}
                  onTogglePaused={(id) => toggleBuildingPaused(settlementId, id)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
