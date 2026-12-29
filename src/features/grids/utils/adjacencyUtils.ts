import { ADJACENCY_LIMIT, ADJACENCY_RULES, ADJACENCY_STEP } from "@/config/buildings/adjacency";
import { cityGridConfig } from "@/config/buildings/cityGrid";
import { mainGridConfig } from "@/config/buildings/grid";
import type { GridId, Settlement, SettlementBuilding } from "@/core/types/game";
import type { IGridConfig } from "../types";

const GRID_CONFIGS: Record<GridId, IGridConfig> = { main: mainGridConfig, city: cityGridConfig };

// Umístění v mřížce; cell je primární buňka
interface GridSpot {
  gridId: GridId;
  cell: number;
}

// Sousední budova a její vliv na bonus, např. 0.1 = +10 %
export interface NeighborEffect {
  buildingKey: string;
  effect: number;
}

// Obdélník, který budova na dané buňce zabírá včetně sloučených buněk
function getArea({ gridId, cell }: GridSpot) {
  const config = GRID_CONFIGS[gridId];
  const merge = config.getGridMerges().find((m) => m.primaryCell === cell);
  const top = Math.floor((cell - 1) / config.getGridMaxCols());
  const left = (cell - 1) % config.getGridMaxCols();
  return { top, left, bottom: top + (merge?.rowSpan ?? 1), right: left + (merge?.colSpan ?? 1) };
}

// Sousedí jen plochy se společnou hranou, dotyk rohem nestačí
function areNeighbors(spotA: GridSpot, spotB: GridSpot): boolean {
  if (spotA.gridId !== spotB.gridId) return false;
  const a = getArea(spotA);
  const b = getArea(spotB);
  const sharesColumns = a.left < b.right && b.left < a.right;
  const sharesRows = a.top < b.bottom && b.top < a.bottom;
  return (
    (sharesRows && (a.right === b.left || b.right === a.left)) ||
    (sharesColumns && (a.bottom === b.top || b.bottom === a.top))
  );
}

function getSpot({ gridId = "main", gridPosition }: SettlementBuilding): GridSpot | null {
  return gridPosition === undefined ? null : { gridId, cell: gridPosition };
}

function getNeighbors(buildings: SettlementBuilding[], spot: GridSpot): SettlementBuilding[] {
  return buildings.filter((b) => {
    const other = getSpot(b);
    return other !== null && areNeighbors(spot, other);
  });
}

function getRuleEffect(buildingKey: string, neighborKey: string): number {
  const rule = ADJACENCY_RULES[buildingKey];
  if (rule?.good.includes(neighborKey)) return ADJACENCY_STEP;
  if (rule?.bad?.includes(neighborKey)) return -ADJACENCY_STEP;
  return 0;
}

function clampBonus(bonus: number): number {
  return Math.max(-ADJACENCY_LIMIT, Math.min(ADJACENCY_LIMIT, bonus));
}

function getEffectsOnSpot(
  buildings: SettlementBuilding[],
  buildingKey: string,
  spot: GridSpot
): NeighborEffect[] {
  return getNeighbors(buildings, spot)
    .filter((b) => !b.paused && !b.damaged)
    .map((b) => ({
      buildingKey: b.buildingKey,
      effect: getRuleEffect(buildingKey, b.buildingKey),
    }))
    .filter(({ effect }) => effect !== 0);
}

function sumEffects(effects: NeighborEffect[]): number {
  return clampBonus(effects.reduce((sum, { effect }) => sum + effect, 0));
}

// Sousedé, kteří mění bonus postavené budovy; neumístěná budova žádné nemá
export function getNeighborEffects(
  settlement: Settlement,
  building: SettlementBuilding
): NeighborEffect[] {
  const spot = getSpot(building);
  return spot ? getEffectsOnSpot(settlement.buildings, building.buildingKey, spot) : [];
}

// Bonusy podle seznamu budov sídla; ten se mění jen se stavbami, objekt sídla každou sekundu
const bonusCache = new WeakMap<SettlementBuilding[], Map<SettlementBuilding, number>>();

// Poměrná změna bonusu budovy díky sousedům, omezená na ADJACENCY_LIMIT
export function getAdjacencyBonus(settlement: Settlement, building: SettlementBuilding): number {
  const bonuses = bonusCache.get(settlement.buildings) ?? new Map<SettlementBuilding, number>();
  bonusCache.set(settlement.buildings, bonuses);
  let bonus = bonuses.get(building);
  if (bonus === undefined) {
    bonus = sumEffects(getNeighborEffects(settlement, building));
    bonuses.set(building, bonus);
  }
  return bonus;
}

export interface PlacementPreview {
  // Bonus, který by na buňce získala umisťovaná budova
  own: number;
  // Změny bonusů okolních budov
  neighbors: NeighborEffect[];
  total: number;
}

/**
 * Spočítá, co by přineslo umístění budovy na danou buňku jí samotné i jejím sousedům.
 * @param {Settlement} settlement - Sídlo, do kterého se budova umisťuje.
 * @param {string} buildingKey - Klíč umisťované budovy.
 * @param {GridSpot} spot - Mřížka a cílová buňka.
 * @param {string} movingId - Id přesouvané budovy, aby se nepočítala na původním místě.
 * @returns {PlacementPreview} - Vlastní bonus, změny u sousedů a jejich součet.
 */
export function getPlacementPreview(
  settlement: Settlement,
  buildingKey: string,
  spot: GridSpot,
  movingId?: string
): PlacementPreview {
  const others = settlement.buildings.filter((b) => b.id !== movingId);
  const own = sumEffects(getEffectsOnSpot(others, buildingKey, spot));

  // U souseda, který už má nejvyšší možný bonus, se další nepočítá
  const neighbors = getNeighbors(others, spot)
    .map((b) => {
      const current = sumEffects(getNeighborEffects({ ...settlement, buildings: others }, b));
      const added = getRuleEffect(b.buildingKey, buildingKey);
      return { buildingKey: b.buildingKey, effect: clampBonus(current + added) - current };
    })
    .filter(({ effect }) => Math.abs(effect) > 0.001);

  return { own, neighbors, total: neighbors.reduce((sum, { effect }) => sum + effect, own) };
}
