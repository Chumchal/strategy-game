import type { TerrainKey } from "@/config/map";
import { VICUS, VICUS_LEVELS, VICUS_LIMITS, VICUS_MIN_AGE } from "@/config/vici";
import type {
  GameState,
  HexCoord,
  MapState,
  PlayerAge,
  Settlement,
  Vicus,
} from "@/core/types/game";
import { canAfford } from "@/features/buildings/utils/requirementUtils";
import { addHex, getHexDistance, getHexesWithin, isSameHex } from "@/features/map/utils/hexUtils";
import { getTerrain, hashNumber } from "@/features/map/utils/terrainUtils";
import { getTerritoryRadius, isInTerritory } from "@/features/map/utils/territoryUtils";

// Posun seedu, aby naleziště nezávisela na terénu ani na posunutí jeho kreseb
const DEPOSIT_SALT = 31;

// Zda je na poli bohaté naleziště; stejně jako terén se počítá ze seedu a neukládá se
export function isRichDeposit(seed: number, { q, r }: HexCoord): boolean {
  return hashNumber(seed + DEPOSIT_SALT, q, r) < VICUS.richShare;
}

// Vlastnosti pole, které určují druh a bonus vicu
export function getVicusSite(
  seed: number,
  coord: HexCoord
): { terrain: TerrainKey; rich: boolean } {
  return { terrain: getTerrain(seed, coord), rich: isRichDeposit(seed, coord) };
}

// Vicus na daném poli spolu s jeho mateřským sídlem
export function findVicusAt(
  settlements: Settlement[],
  coord: HexCoord
): { settlement: Settlement; vicus: Vicus } | null {
  for (const settlement of settlements) {
    const vicus = settlement.vici?.find((v) => isSameHex(v.position, coord));
    if (vicus) return { settlement, vicus };
  }
  return null;
}

export function isInVicusReach(map: MapState, settlementId: string, coord: HexCoord): boolean {
  const home = map.positions[settlementId];
  return home !== undefined && getHexDistance(home, coord) <= VICUS.maxDistance;
}

// Důvod, proč pole samo o sobě není vhodné pro vicus daného sídla, jinak null
function getSiteBlocker(
  map: MapState,
  settlements: Settlement[],
  rank: PlayerAge,
  settlementId: string,
  coord: HexCoord
): string | null {
  if (!isInTerritory(coord, getTerritoryRadius(rank))) return "Pole leží za hranicí říše";
  if (!isInVicusReach(map, settlementId, coord)) {
    return `Vicus může stát nejvýš ${VICUS.maxDistance} pole od sídla`;
  }
  if (Object.values(map.positions).some((position) => isSameHex(position, coord))) {
    return "Na poli už stojí sídlo";
  }
  return findVicusAt(settlements, coord) ? "Na poli už stojí vicus" : null;
}

function getLimitBlocker({ age, vici = [] }: Settlement): string | null {
  const { count } = VICUS_LIMITS[age];
  if (count === 0) return `Vici zakládají sídla od věku ${VICUS_MIN_AGE}`;
  return vici.length >= count ? `Sídlo má nejvyšší počet vici (${count})` : null;
}

/**
 * Zjistí, proč sídlo nemůže na poli založit vicus.
 * @param {GameState} state - Stav hry.
 * @param {Settlement} settlement - Mateřské sídlo.
 * @param {HexCoord} coord - Posuzované pole.
 * @returns {string | null} - Důvod, nebo null, když založení nic nebrání.
 */
export function getVicusBlocker(
  state: GameState,
  settlement: Settlement,
  coord: HexCoord
): string | null {
  const { map, settlements, age, resources } = state;
  if (!map) return "Mapa není k dispozici";
  return (
    getSiteBlocker(map, settlements, age, settlement.id, coord) ??
    (state.banditCamps?.some((c) => !c.hidden && isSameHex(c.position, coord))
      ? "Na poli je tábor banditů"
      : null) ??
    getLimitBlocker(settlement) ??
    (canAfford(resources, VICUS_LEVELS[0].cost) ? null : "Nedostatek surovin")
  );
}

// Pole, na kterých může sídlo založit vicus; prázdné, když má limit vyčerpaný
export function getVicusSites(
  map: MapState,
  settlements: Settlement[],
  rank: PlayerAge,
  settlement: Settlement
): HexCoord[] {
  const home = map.positions[settlement.id];
  if (!home || getLimitBlocker(settlement)) return [];
  return getHexesWithin(VICUS.maxDistance)
    .map((offset) => addHex(home, offset))
    .filter((coord) => !getSiteBlocker(map, settlements, rank, settlement.id, coord));
}

// Důvod, proč vicus teď nelze vylepšit, jinak null
export function getVicusUpgradeBlocker(
  { resources }: GameState,
  { age }: Settlement,
  { level, construction }: Vicus
): string | null {
  if (construction) return "Vicus se právě staví";
  const next = VICUS_LEVELS[level];
  if (!next) return "Vicus má nejvyšší úroveň";
  if (level >= VICUS_LIMITS[age].maxLevel) return "Vyšší úroveň vyžaduje vyšší věk sídla";
  return canAfford(resources, next.cost) ? null : "Nedostatek surovin";
}

export function isVicusFinished({ construction }: Vicus, now: number): boolean {
  return (
    construction !== undefined &&
    now - new Date(construction.startedAt).getTime() >= construction.duration * 1000
  );
}

// Podíl hotové stavby 0–1
export function getVicusProgress({ construction }: Vicus): number {
  if (!construction) return 1;
  const elapsed = (Date.now() - new Date(construction.startedAt).getTime()) / 1000;
  return Math.min(1, elapsed / construction.duration);
}
