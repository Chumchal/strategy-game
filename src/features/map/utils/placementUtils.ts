import { TERRITORY } from "@/config/map";
import type { BanditCamp, GameState, HexCoord, MapState, Settlement } from "@/core/types/game";
import { getHexDistance, getHexesWithin, getHexRadius, isSameHex, MAP_CENTER } from "./hexUtils";
import { getTerrainConfig, hashNumber, hashText } from "./terrainUtils";
import { getTerritoryRadius, isInTerritory } from "./territoryUtils";

/**
 * Zjistí, proč na poli nemůže stát sídlo.
 * @param {MapState} map - Mapa s polohami sídel.
 * @param {Settlement[]} settlements - Sídla, jejichž vici pole zabírají.
 * @param {number} radius - Poloměr území říše.
 * @param {HexCoord} coord - Posuzované pole.
 * @param {string} movingId - Přesouvané sídlo, jehož současná poloha ani vici nevadí.
 * @param {BanditCamp[]} camps - Tábory banditů; vadí jen odhalené, skryté zaniknou samy.
 * @returns {string | null} - Důvod, nebo null, když je pole vhodné.
 */
export function getPlacementBlocker(
  map: MapState,
  settlements: Settlement[],
  radius: number,
  coord: HexCoord,
  movingId?: string,
  camps: BanditCamp[] = []
): string | null {
  if (!isInTerritory(coord, radius)) return "Pole leží za hranicí říše";
  const terrain = getTerrainConfig(map.seed, coord);
  if (!terrain.buildable) return `Terén „${terrain.label}“ není vhodný pro sídlo`;
  const others = Object.entries(map.positions).filter(([id]) => id !== movingId);
  if (others.some(([, position]) => isSameHex(position, coord))) return "Na poli už stojí sídlo";
  if (
    settlements.some(
      ({ id, vici }) => id !== movingId && vici?.some((v) => isSameHex(v.position, coord))
    )
  ) {
    return "Na poli stojí vicus";
  }
  if (camps.some((camp) => !camp.hidden && isSameHex(camp.position, coord))) {
    return "Na poli je tábor banditů";
  }
  if (
    others.some(([, position]) => getHexDistance(position, coord) < TERRITORY.minSettlementDistance)
  ) {
    return "Příliš blízko jinému sídlu";
  }
  if (movingId && map.positions[movingId] && isSameHex(map.positions[movingId], coord)) {
    return "Sídlo už tu stojí";
  }
  return null;
}

/**
 * Navrhne místo pro nové sídlo: vhodné pole nejblíž doporučené vzdálenosti od rodiče.
 * Pro stejnou mapu vrací vždy totéž.
 * @param {MapState} map - Mapa s polohami sídel.
 * @param {Settlement[]} settlements - Sídla, jejichž vici pole zabírají.
 * @param {number} radius - Poloměr území říše.
 * @param {string | null} parentId - Nadřazené sídlo.
 * @returns {HexCoord | null} - Navržené pole, nebo null, když je říše plná.
 */
export function suggestPosition(
  map: MapState,
  settlements: Settlement[],
  radius: number,
  parentId: string | null
): HexCoord | null {
  const parent = (parentId && map.positions[parentId]) || MAP_CENTER;
  // Zlomek z hashe rozhoduje mezi stejně vzdálenými poli
  const score = (coord: HexCoord) =>
    Math.abs(getHexDistance(coord, parent) - TERRITORY.suggestedParentDistance) +
    hashNumber(map.seed, coord.q, coord.r) * 0.9;
  return getHexesWithin(radius)
    .filter((coord) => getPlacementBlocker(map, settlements, radius, coord) === null)
    .reduce<HexCoord | null>(
      (best, coord) => (best === null || score(coord) < score(best) ? coord : best),
      null
    );
}

// Nejbližší volné pole ke středu bez ohledu na hranici; záchrana pro hry s příliš mnoha sídly
function findAnyFreeHex(map: MapState): HexCoord {
  const occupied = Object.values(map.positions);
  for (let radius = 1; ; radius++) {
    const free = getHexesWithin(radius).find(
      (coord) =>
        getHexRadius(coord) === radius &&
        getTerrainConfig(map.seed, coord).buildable &&
        !occupied.some((position) => isSameHex(position, coord))
    );
    if (free) return free;
  }
}

/**
 * Doplní mapu do her, které ji ještě nemají, a polohu sídlům bez ní. Výsledek závisí jen na
 * stavu hry, takže opakované volání dává totéž; úplnou mapu vrací stejnou referencí.
 * @param {GameState} state - Stav hry, může pocházet ze starší verze.
 * @returns {MapState} - Mapa, na které mají polohu všechna sídla.
 */
export function normalizeMap(state: GameState): MapState {
  const current = state.map;
  const missing = state.settlements.filter((s) => !current?.positions[s.id]);
  if (current && missing.length === 0) return current;

  const map: MapState = {
    seed: current?.seed ?? hashText(state.createdAt),
    positions: { ...current?.positions },
    roads: current?.roads ?? [],
  };
  const radius = getTerritoryRadius(state.age);
  for (const { id, parentId } of missing) {
    const isCapital = parentId === null && Object.keys(map.positions).length === 0;
    map.positions[id] = isCapital
      ? MAP_CENTER
      : (suggestPosition(map, state.settlements, radius, parentId) ?? findAnyFreeHex(map));
  }
  return map;
}

// Důvod, proč sídlo teď nelze přesunout, jinak null
export function getMoveBlocker(settlement: Settlement, settlements: Settlement[]): string | null {
  if (settlement.military.threat) return "Sídlu hrozí útok";
  const isTravelling = settlements.some((s) =>
    s.military.garrisons.some(
      (g) =>
        (s.id === settlement.id || g.hostId === settlement.id) && (g.travelLeft > 0 || g.returning)
    )
  );
  return isTravelling ? "Do sídla nebo z něj právě cestuje posádka" : null;
}
