import { cityGridConfig } from "@/config/buildings/cityGrid";
import { mainGridConfig } from "@/config/buildings/grid";
import type {
  GameState,
  GridId,
  PlacedBuilding,
  Settlement,
  SettlementBuilding,
} from "@/core/types/game";
import { getSettlementConstructions } from "@/features/construction/utils/constructionUtils";
import { getPlacementPreview } from "@/features/grids/utils/adjacencyUtils";
import {
  canPlaceBuildingOnCell,
  getVisibleCells,
  mapByGridPosition,
} from "@/features/grids/utils/gridCellUtils";
import { hashNumber } from "@/features/map/utils/terrainUtils";
import { getTownHallLevel, isArchitectWorkingIn } from "./townHallUtils";

const GRID_CONFIGS = { main: mainGridConfig, city: cityGridConfig };

export interface GridSpot {
  gridId: GridId;
  cell: number;
}

// Rozložení, podle kterého se staví: jiné sídlo, nebo uložený plán
export interface LayoutTemplate {
  name: string;
  buildings: PlacedBuilding[];
}

function getSettlementSeed(id: string): number {
  return [...id].reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) | 0, 7);
}

/**
 * Vypíše buňky všech mřížek sídla, na které budova smí a kde nic nevzniká.
 * @param {GameState} state - Aktuální stav hry.
 * @param {Settlement} settlement - Sídlo, ve kterém se staví.
 * @param {string} buildingKey - Umisťovaná budova.
 * @returns {GridSpot[]} - Místa včetně těch, na kterých už stojí jiná budova.
 */
function getAllowedSpots(
  state: GameState,
  settlement: Settlement,
  buildingKey: string
): GridSpot[] {
  const constructions = getSettlementConstructions(state.constructions, settlement.id);
  const hasCityCenter = settlement.buildings.some((b) => b.buildingKey === "cityCenter");
  const grids: GridId[] = hasCityCenter ? ["main", "city"] : ["main"];

  return grids.flatMap((gridId) => {
    const gridConfig = GRID_CONFIGS[gridId];
    const { cols, rows } = gridConfig.getGridSize(settlement.age);
    const absorbed = gridConfig.getAbsorbedCells();
    const pending = mapByGridPosition(constructions, gridId);
    return getVisibleCells(cols, rows, gridConfig.getGridMaxCols())
      .filter(
        (cell) =>
          !absorbed.has(cell) &&
          !pending.has(cell) &&
          canPlaceBuildingOnCell(buildingKey, gridConfig, cell)
      )
      .map((cell) => ({ gridId, cell }));
  });
}

// Volné buňky, na které budova smí
export function getFreeSpots(
  state: GameState,
  settlement: Settlement,
  buildingKey: string
): GridSpot[] {
  const built = getLayout(settlement);
  return getAllowedSpots(state, settlement, buildingKey).filter(
    ({ gridId, cell }) => !built[gridId].has(cell)
  );
}

// Pseudonáhodný výběr, který se do další stavby v sídle nemění
function pickRandomSpot(state: GameState, settlement: Settlement, spots: GridSpot[]): GridSpot {
  const pending = getSettlementConstructions(state.constructions, settlement.id).length;
  const order = settlement.buildings.length + pending;
  const random = hashNumber(getSettlementSeed(settlement.id), order, 17);
  return spots[Math.floor(random * spots.length)];
}

// Vzor, podle kterého architekt pracuje: uložený plán, jinak sídlo s nejvyšší radnicí
export function getArchitectTemplate(state: GameState): LayoutTemplate | null {
  const { architect, cityPlans = [], settlements } = state;
  if (!architect) return null;
  const plan = cityPlans.find(({ id }) => id === architect.planId);
  return plan ?? getLayoutTemplate(settlements, architect.settlementId);
}

/**
 * Najde sídlo, které je výchozím vzorem: to s nejvyšší funkční radnicí, při shodě dříve založené.
 * @param {Settlement[]} settlements - Všechna sídla v pořadí založení.
 * @param {string} settlementId - Upravované sídlo; samo sobě vzorem být nemůže.
 * @returns {Settlement | null} - Vzorové sídlo, nebo null, když vyšší radnici má jen upravované.
 */
export function getLayoutTemplate(
  settlements: Settlement[],
  settlementId: string
): Settlement | null {
  const level = getTownHallLevel(settlements);
  const template = settlements.find((s) => level > 0 && getTownHallLevel([s]) === level);
  return template && template.id !== settlementId ? template : null;
}

// Budovy vzoru podle mřížky a buňky
function getLayout({ buildings }: LayoutTemplate): Record<GridId, Map<number, PlacedBuilding>> {
  return {
    main: mapByGridPosition(buildings, "main"),
    city: mapByGridPosition(buildings, "city"),
  };
}

/**
 * Vybere místo podle vzorového sídla: buňku, kde ve vzoru stojí stejná budova, jinak buňku
 * s nejlepším sousedstvím. Buňky, které vzor určuje jiným budovám, obsadí až jako poslední.
 * @param {Settlement} settlement - Sídlo, ve kterém se staví.
 * @param {LayoutTemplate} template - Vzor; čísla buněk jsou ve všech sídlech stejná.
 * @param {string} buildingKey - Umisťovaná budova.
 * @param {GridSpot[]} free - Volné povolené buňky, aspoň jedna.
 * @returns {GridSpot[]} - Stejně dobrá místa.
 */
export function getLayoutSpots(
  settlement: Settlement,
  template: LayoutTemplate,
  buildingKey: string,
  free: GridSpot[]
): GridSpot[] {
  const layout = getLayout(template);
  const getPlanned = ({ gridId, cell }: GridSpot) => layout[gridId].get(cell)?.buildingKey;

  const matching = free.find((spot) => getPlanned(spot) === buildingKey);
  if (matching) return [matching];

  const unplanned = free.filter((spot) => getPlanned(spot) === undefined);
  const scored = (unplanned.length > 0 ? unplanned : free).map((spot) => ({
    spot,
    // Zaokrouhlení, aby shodu bonusů nerozhodla nepřesnost desetinných čísel
    bonus: Math.round(getPlacementPreview(settlement, buildingKey, spot).total * 100),
  }));
  const best = Math.max(...scored.map(({ bonus }) => bonus));
  return scored.filter(({ bonus }) => bonus === best).map(({ spot }) => spot);
}

/**
 * Vybere pro budovu volnou buňku: podle vzoru, když v sídle pracuje architekt, jinak
 * pseudonáhodně bez ohledu na sousedství.
 * @param {GameState} state - Aktuální stav hry.
 * @param {Settlement} settlement - Sídlo, ve kterém se staví.
 * @param {string} buildingKey - Umisťovaná budova.
 * @returns {GridSpot | null} - Mřížka a buňka, nebo null, když pro budovu není místo.
 */
export function pickBuildingSpot(
  state: GameState,
  settlement: Settlement,
  buildingKey: string
): GridSpot | null {
  const free = getFreeSpots(state, settlement, buildingKey);
  if (free.length === 0) return null;
  const template = isArchitectWorkingIn(state, settlement.id) ? getArchitectTemplate(state) : null;
  const spots = template
    ? getLayoutSpots(settlement, template, buildingKey, free)
    : free.filter(({ gridId }) => gridId === free[0].gridId);
  return pickRandomSpot(state, settlement, spots);
}

// ---- Přestavba ----

// Přesun jedné budovy; displaced je budova, která jí uvolní místo
export interface RebuildStep {
  buildingId: string;
  spot: GridSpot;
  displaced?: { buildingId: string; spot: GridSpot };
}

function getSpot({ gridId = "main", gridPosition }: SettlementBuilding): GridSpot | null {
  return gridPosition === undefined ? null : { gridId, cell: gridPosition };
}

/**
 * Najde další krok přestavby sídla podle vzoru. Po každém kroku stojí na správném místě o budovu
 * víc a správně stojící se nehýbou, takže přestavba vždy skončí.
 * @param {GameState} state - Aktuální stav hry.
 * @param {Settlement} settlement - Přestavované sídlo.
 * @param {LayoutTemplate} template - Vzorové rozložení.
 * @returns {RebuildStep | null} - Přesun budovy, nebo null, když už není co zlepšit.
 */
export function getRebuildStep(
  state: GameState,
  settlement: Settlement,
  template: LayoutTemplate
): RebuildStep | null {
  const layout = getLayout(template);
  const built = {
    main: mapByGridPosition(settlement.buildings, "main"),
    city: mapByGridPosition(settlement.buildings, "city"),
  };
  const isInPlace = (building: SettlementBuilding) => {
    const spot = getSpot(building);
    return (
      spot !== null && layout[spot.gridId].get(spot.cell)?.buildingKey === building.buildingKey
    );
  };
  // Neumístěné budovy jdou napřed, aby se kvůli nim nemuselo dvakrát přesouvat
  const misplaced = settlement.buildings
    .filter((b) => !isInPlace(b))
    .sort((a, b) => Number(getSpot(a) !== null) - Number(getSpot(b) !== null));

  for (const building of misplaced) {
    const { buildingKey } = building;
    const targets = getAllowedSpots(state, settlement, buildingKey).filter(
      ({ gridId, cell }) =>
        layout[gridId].get(cell)?.buildingKey === buildingKey &&
        built[gridId].get(cell)?.buildingKey !== buildingKey
    );
    for (const spot of targets) {
      const occupant = built[spot.gridId].get(spot.cell);
      if (!occupant) return { buildingId: building.id, spot };
      const origin = getSpot(building);
      const canSwap =
        origin !== null &&
        getAllowedSpots(state, settlement, occupant.buildingKey).some(
          ({ gridId, cell }) => gridId === origin.gridId && cell === origin.cell
        );
      const free = getFreeSpots(state, settlement, occupant.buildingKey);
      const newSpot = canSwap
        ? origin
        : free.length > 0 && getLayoutSpots(settlement, template, occupant.buildingKey, free)[0];
      if (newSpot) {
        return {
          buildingId: building.id,
          spot,
          displaced: { buildingId: occupant.id, spot: newSpot },
        };
      }
    }
  }

  // Budovy, které vzor nemá a hráč je ještě neumístil
  for (const building of misplaced) {
    if (getSpot(building)) continue;
    const free = getFreeSpots(state, settlement, building.buildingKey);
    if (free.length === 0) continue;
    const [spot] = getLayoutSpots(settlement, template, building.buildingKey, free);
    return { buildingId: building.id, spot };
  }
  return null;
}
