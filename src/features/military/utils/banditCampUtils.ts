import {
  BANDIT_LEADER,
  CAMP_MISSIONS,
  CAMPS,
  EXPEDITION,
  HARASSMENT,
  SURVEY,
  UNITS,
} from "@/config/military";
import { AGE_ORDER } from "@/core/types/game";
import type {
  Army,
  BanditCamp,
  CampMission,
  CampMissionKind,
  GameState,
  Harassment,
  HexCoord,
  MapState,
  ResourceAmounts,
  Settlement,
} from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { getHexDistance, getHexesWithin, isSameHex } from "@/features/map/utils/hexUtils";
import { getTerrain } from "@/features/map/utils/terrainUtils";
import { getTravelRoute } from "@/features/map/utils/travelUtils";
import { isInTerritory } from "@/features/map/utils/territoryUtils";
import type { TravelRoute } from "@/features/map/utils/travelUtils";
import { countArmy, getHomeArmy, getMilitaryEffects, mapArmy } from "./armyUtils";
import { getUnitsStrength } from "./expeditionUtils";
import { getLeadingLegate, getLegateAttackBonus } from "./legateBonusUtils";
import { getRoadReduction } from "./roadUtils";
import { getExpectedThreat, getLossRate, isThreatened } from "./threatUtils";
import type { Rng } from "./threatUtils";

export const CAMP_MISSION_LABELS: Record<CampMissionKind, string> = {
  raid: "Útok na tábor",
  recon: "Průzkum tábora",
  survey: "Průzkum okolí",
};

export function getCampName(camp: BanditCamp): string {
  return camp.leader ? `Doupě vůdce ${camp.leader}` : "Tábor banditů";
}

// Součet dvou neúplných výčtů surovin
function mergeAmounts(a: ResourceAmounts, b: ResourceAmounts): ResourceAmounts {
  const result = { ...a };
  for (const [key, amount] of getResourceEntries(b))
    result[key] = (result[key] ?? 0) + (amount ?? 0);
  return result;
}

function isAgeAtLeast(age: Settlement["age"], minAge: Settlement["age"]): boolean {
  return AGE_ORDER.indexOf(age) >= AGE_ORDER.indexOf(minAge);
}

// Tábory do dané vzdálenosti od pole, nejbližší první
export function getCampsNear(camps: BanditCamp[], coord: HexCoord, range: number): BanditCamp[] {
  return camps
    .filter((camp) => getHexDistance(camp.position, coord) <= range)
    .sort((a, b) => getHexDistance(a.position, coord) - getHexDistance(b.position, coord));
}

// Tábor na daném poli
export function findCampAt(camps: BanditCamp[] = [], coord: HexCoord): BanditCamp | undefined {
  return camps.find((camp) => isSameHex(camp.position, coord));
}

// Zda pole zabírá sídlo nebo vicus
function isOccupied(map: MapState, settlements: Settlement[], coord: HexCoord): boolean {
  return (
    Object.values(map.positions).some((position) => isSameHex(position, coord)) ||
    settlements.some(({ vici }) => vici?.some((v) => isSameHex(v.position, coord)))
  );
}

/**
 * Vybere pole pro nový tábor kdekoli na území říše: mimo vodu a obsazená pole a aspoň
 * `CAMPS.minDistance` od každého sídla. Les, kopce a hory mají přednost.
 * @param {MapState} map - Mapa s polohami sídel.
 * @param {Settlement[]} settlements - Všechna sídla, kvůli vici.
 * @param {BanditCamp[]} camps - Stávající tábory.
 * @param {number} radius - Poloměr území říše.
 * @param {Rng} rng - Zdroj náhody.
 * @returns {HexCoord | null} - Pole tábora, nebo null, když žádné vhodné není.
 */
export function pickCampSite(
  map: MapState,
  settlements: Settlement[],
  camps: BanditCamp[],
  radius: number,
  rng: Rng
): HexCoord | null {
  const positions = Object.values(map.positions);
  const candidates = getHexesWithin(radius).filter(
    (coord) =>
      isInTerritory(coord, radius) &&
      !CAMPS.forbiddenTerrain.includes(getTerrain(map.seed, coord)) &&
      positions.every((p) => getHexDistance(p, coord) >= CAMPS.minDistance) &&
      !isOccupied(map, settlements, coord) &&
      !findCampAt(camps, coord)
  );
  const weights = candidates.map((c) => CAMPS.terrainWeight[getTerrain(map.seed, c)] ?? 1);
  let roll = rng() * weights.reduce((sum, w) => sum + w, 0);
  return candidates.find((_, i) => (roll -= weights[i]) < 0) ?? null;
}

// Kolik táborů má v říši být: součet podle věku všech ohrožených sídel
export function getCampTarget(settlements: Settlement[]): number {
  return settlements
    .filter((s) => isThreatened(s))
    .reduce((sum, s) => sum + CAMPS.perSettlement[s.age], 0);
}

// Sídlo nejblíž danému poli; určuje sílu tábora, který tu vzniká
export function getNearestSettlement(
  map: MapState,
  settlements: Settlement[],
  coord: HexCoord
): Settlement | undefined {
  let nearest: Settlement | undefined;
  let best = Infinity;
  for (const settlement of settlements) {
    const position = map.positions[settlement.id];
    const distance = position ? getHexDistance(position, coord) : Infinity;
    if (distance < best) {
      best = distance;
      nearest = settlement;
    }
  }
  return nearest;
}

/**
 * Vytvoří tábor. Doupě vůdce je silnější, vždy skryté a jen jedno naráz.
 * @param {GameState} state - Stav hry, kvůli věku sídel a stávajícím táborům.
 * @param {Settlement} settlement - Nejbližší sídlo; jeho očekávaný útok určuje sílu tábora.
 * @param {HexCoord} position - Pole tábora.
 * @param {BanditCamp[]} camps - Stávající tábory.
 * @param {Rng} rng - Zdroj náhody.
 * @returns {BanditCamp} - Nový tábor.
 */
export function createCamp(
  state: GameState,
  settlement: Settlement,
  position: HexCoord,
  camps: BanditCamp[],
  rng: Rng
): BanditCamp {
  const expected = getExpectedThreat(settlement);
  const isLeader = shouldSpawnLeader(state, camps, rng);
  const multiplier = isLeader ? BANDIT_LEADER.strengthMultiplier : 1;
  return {
    id: crypto.randomUUID(),
    position,
    strength: Math.max(1, Math.round(expected * CAMPS.startStrength * multiplier)),
    maxStrength: Math.max(1, Math.round(expected * CAMPS.maxStrengthMultiplier * multiplier)),
    loot: {},
    hidden: isLeader || rng() < CAMPS.hiddenChance,
    leader: isLeader
      ? BANDIT_LEADER.names[Math.floor(rng() * BANDIT_LEADER.names.length)]
      : undefined,
  };
}

function shouldSpawnLeader(state: GameState, camps: BanditCamp[], rng: Rng): boolean {
  if (camps.some((camp) => camp.leader)) return false;
  const ages = state.settlements.map((s) => s.age);
  if (!ages.some((age) => isAgeAtLeast(age, BANDIT_LEADER.minAge))) return false;
  const neverDefeated = (state.militaryStats?.leadersDefeated ?? 0) === 0;
  // Zaručené doupě vůdce přijde až po prvním obyčejném táboře
  if (
    neverDefeated &&
    camps.length > 0 &&
    ages.some((age) => isAgeAtLeast(age, BANDIT_LEADER.guaranteedFromAge))
  ) {
    return true;
  }
  return rng() < BANDIT_LEADER.chance;
}

// Tábor po herní sekundě růstu; roste podílem síly, kterou by měl proti sídlu bez vůdce i s ním
export function growCamp(camp: BanditCamp, gameSpeed: number): BanditCamp {
  if (camp.strength >= camp.maxStrength) return camp;
  const expected = camp.maxStrength / CAMPS.maxStrengthMultiplier;
  const growth = (expected * CAMPS.growthPerMinute * gameSpeed) / 60;
  return { ...camp, strength: Math.min(camp.maxStrength, camp.strength + growth) };
}

// Tábor po nájezdu: uloupené suroviny přidá ke kořisti, odražený nájezd ho oslabí
export function applyRaidOutcome(
  camp: BanditCamp,
  defended: boolean,
  plunder: ResourceAmounts
): BanditCamp {
  if (!defended) return { ...camp, loot: mergeAmounts(camp.loot, plunder), hidden: false };
  return {
    ...camp,
    hidden: false,
    strength: Math.max(1, camp.strength * (1 - CAMPS.defeatStrengthLoss)),
  };
}

export type CampRating = "slabý" | "vyrovnaný" | "silný" | "drtivý";

export interface CampEstimate {
  // Přesná síla z průzkumu jezdců, jinak null
  exact: number | null;
  // Odhad bez průzkumu
  min: number;
  max: number;
  rating: CampRating;
  // Kdy jezdci tábor prozkoumali (ISO čas)
  scoutedAt?: string;
}

function getRating(strength: number, defense: number): CampRating {
  const ratio = defense > 0 ? strength / defense : 3;
  if (ratio < 0.6) return "slabý";
  if (ratio < 1.2) return "vyrovnaný";
  if (ratio < 2) return "silný";
  return "drtivý";
}

/**
 * Co hráč o síle tábora ví: přesnou sílu z průzkumu jezdců, jinak rozpětí ±50 % a slovní odhad
 * vůči obraně nejbližšího sídla. Odhad se drží zaokrouhleného středu, aby neprozradil přesné číslo.
 * @param {BanditCamp} camp - Posuzovaný tábor.
 * @param {number} defense - Síla obrany, se kterou se tábor porovná.
 * @returns {CampEstimate} - Odhad síly.
 */
export function getCampEstimate(camp: BanditCamp, defense: number): CampEstimate {
  if (camp.scouted) {
    const exact = Math.round(camp.scouted.strength);
    return {
      exact,
      min: exact,
      max: exact,
      rating: getRating(exact, defense),
      scoutedAt: camp.scouted.at,
    };
  }
  const center = Math.max(5, Math.round(camp.strength / 5) * 5);
  return {
    exact: null,
    min: Math.round(center * 0.5),
    max: Math.round(center * 1.5),
    rating: getRating(center, defense),
  };
}

/**
 * Obtěžování sídla tábory v okolí: počet táborů v dosahu a vici, které leží těsně u některého.
 * @param {Settlement} settlement - Posuzované sídlo.
 * @param {MapState} map - Mapa s polohami sídel.
 * @param {BanditCamp[]} camps - Všechny tábory, i skryté.
 * @returns {Harassment} - Obtěžování sídla.
 */
export function getHarassment(
  settlement: Settlement,
  map: MapState,
  camps: BanditCamp[]
): Harassment {
  const position = map.positions[settlement.id];
  if (!position) return { camps: 0, vici: [] };
  return {
    camps: getCampsNear(camps, position, HARASSMENT.range).length,
    vici: (settlement.vici ?? [])
      .filter((v) =>
        camps.some((c) => getHexDistance(c.position, v.position) <= HARASSMENT.vicusRange)
      )
      .map((v) => v.id),
  };
}

// Tábory, na které sídlo dosáhne, nejbližší první; skryté jen s includeHidden
export function getReachableCamps(
  settlement: Settlement,
  map: MapState | undefined,
  camps: BanditCamp[] = [],
  includeHidden = false
): BanditCamp[] {
  const position = map?.positions[settlement.id];
  if (!position) return [];
  return getCampsNear(camps, position, CAMP_MISSIONS.range).filter(
    (camp) => includeHidden || !camp.hidden
  );
}

// Trasa oddílu ze sídla k cílovému poli
export function getMissionRoute(
  map: MapState,
  settlement: Settlement,
  target: HexCoord
): TravelRoute | null {
  const from = map.positions[settlement.id];
  return from ? getTravelRoute(map, from, target) : null;
}

export function getSurveyRadius(settlement: Settlement): number {
  return SURVEY.radiusByAge[settlement.age] ?? 0;
}

/**
 * Doba akce oddílu tam i zpět. Pochod k táboru se řídí trasou na mapě, průzkum okolí dosahem;
 * převaha jezdců a cesty v sídle ji zkracují, průzkum tábora jezdci je rychlejší.
 * @param {Settlement} settlement - Sídlo, ze kterého oddíl vychází.
 * @param {MapState} map - Mapa s terénem a cestami.
 * @param {CampMissionKind} kind - Druh akce.
 * @param {Army} units - Oddíl.
 * @param {HexCoord} target - Cílový tábor; u průzkumu okolí se nepoužije.
 * @returns {number} - Herní sekundy do návratu.
 */
export function getMissionDuration(
  settlement: Settlement,
  map: MapState,
  kind: CampMissionKind,
  units: Army,
  target?: HexCoord
): number {
  const total = countArmy(units);
  const isCavalry = total > 0 && units.jezdci / total >= EXPEDITION.cavalryShare;
  const roads = 1 - getRoadReduction(settlement);
  if (kind === "survey") {
    const cavalry = isCavalry ? EXPEDITION.cavalryDurationMultiplier : 1;
    return Math.round(getSurveyRadius(settlement) * SURVEY.secondsPerRadius * cavalry * roads);
  }
  const oneWay = (target && getMissionRoute(map, settlement, target)?.seconds) ?? 0;
  const speed =
    kind === "recon"
      ? CAMP_MISSIONS.reconDurationMultiplier
      : isCavalry
        ? EXPEDITION.cavalryDurationMultiplier
        : 1;
  return Math.max(1, Math.round(oneWay * 2 * speed * roads));
}

/**
 * Důvod, proč akci teď nelze vyslat, jinak null. Oddíl může být venku jen jeden, ať na výpravě,
 * nebo u tábora.
 * @param {Settlement} settlement - Sídlo, ze kterého oddíl vychází.
 * @param {CampMissionKind} kind - Druh akce.
 * @param {Army} units - Zvolený oddíl; bez jednotek se kontrolují jen ostatní podmínky.
 * @returns {string | null} - Důvod, nebo null.
 */
export function getMissionBlocker(
  settlement: Settlement,
  kind: CampMissionKind,
  units?: Army
): string | null {
  if (!isThreatened(settlement)) return "Až od věku Vesnice";
  const { military } = settlement;
  if (military.expedition || military.mission) return "Oddíl už je na výpravě";
  if (kind === "survey" && getSurveyRadius(settlement) <= 0) return "Sídlo je na průzkum malé";
  if (kind === "recon") {
    if (!isAgeAtLeast(settlement.age, UNITS.jezdci.minAge)) {
      return `Vyžaduje jezdce (od věku ${UNITS.jezdci.minAge})`;
    }
    if (getHomeArmy(settlement).jezdci < CAMP_MISSIONS.reconMinCavalry) {
      return `Vyžaduje aspoň ${CAMP_MISSIONS.reconMinCavalry} jezdce doma`;
    }
  }
  if (!units) return null;
  if (kind === "recon" && countArmy(units) !== units.jezdci) return "Průzkum zvládnou jen jezdci";
  if (kind === "recon" && units.jezdci < CAMP_MISSIONS.reconMinCavalry) {
    return `Pošli aspoň ${CAMP_MISSIONS.reconMinCavalry} jezdce`;
  }
  if (kind === "survey" && countArmy(units) < SURVEY.minUnits) {
    return `Pošli aspoň ${SURVEY.minUnits} jednotky`;
  }
  if (countArmy(units) === 0) return "Vyber jednotky";
  return null;
}

// Tábory, které průzkum okolí sídla odhalí
export function getSurveyedCamps(
  settlement: Settlement,
  map: MapState | undefined,
  camps: BanditCamp[]
): BanditCamp[] {
  const position = map?.positions[settlement.id];
  if (!position) return [];
  return getCampsNear(camps, position, getSurveyRadius(settlement)).filter((c) => c.hidden);
}

export interface RaidResult {
  success: boolean;
  strength: number;
  campStrength: number;
  losses: Army;
  reward: ResourceAmounts;
  gloria: number;
}

/**
 * Vyhodnotí útok oddílu na tábor: síla oddílu proti skutečné síle tábora s náhodou ±20 %.
 * @param {Settlement} settlement - Sídlo, ze kterého oddíl vyšel; určuje bonusy jednotek.
 * @param {CampMission} mission - Dokončený útok.
 * @param {BanditCamp} camp - Napadený tábor.
 * @param {Rng} rng - Zdroj náhody.
 * @returns {RaidResult} - Úspěch, padlí a kořist; stav hry nemění.
 */
export function resolveCampRaid(
  settlement: Settlement,
  mission: CampMission,
  camp: BanditCamp,
  rng: Rng
): RaidResult {
  const effects = getMilitaryEffects(settlement);
  const leader = getLeadingLegate(settlement, "mission");
  const strength = getUnitsStrength(settlement, mission.units, leader);
  const [min, max] = CAMP_MISSIONS.randomness;
  const campStrength = Math.max(1, Math.round(camp.strength * (min + (max - min) * rng())));
  const ratio = strength / campStrength;
  const success = ratio >= 1;
  const lossReduction = effects.lossReduction + getLegateAttackBonus(leader).lossReduction;
  const lossRate = getLossRate(success, ratio, rng) * (1 - lossReduction);
  const losses = mapArmy((unit) => Math.round(mission.units[unit] * lossRate));
  if (!success) return { success, strength, campStrength, losses, reward: {}, gloria: 0 };

  const multiplier = camp.leader ? BANDIT_LEADER.lootMultiplier : 1;
  let reward: ResourceAmounts = { ...camp.loot };
  for (const [key, perStrength] of Object.entries(CAMPS.lootPerStrength)) {
    const amount = Math.floor(camp.strength * (perStrength ?? 0) * multiplier);
    if (amount > 0) reward = mergeAmounts(reward, { [key]: amount });
  }
  const gloria =
    Math.max(1, Math.round(camp.strength * CAMPS.gloriaPerStrength)) +
    (camp.leader ? BANDIT_LEADER.gloria : 0);
  return { success, strength, campStrength, losses, reward, gloria };
}

// Tábor po neúspěšném útoku: odhalený a oslabený o část síly oddílu
export function weakenCamp(camp: BanditCamp, detachmentStrength: number): BanditCamp {
  return { ...camp, hidden: false, strength: Math.max(1, camp.strength - detachmentStrength / 2) };
}

// Tábory na polích, která mezitím zabralo sídlo nebo vicus (např. postavené na skrytém táboře), zanikají
export function removeOccupiedCamps(
  camps: BanditCamp[],
  map: MapState,
  settlements: Settlement[]
): BanditCamp[] {
  const kept = camps.filter((camp) => !isOccupied(map, settlements, camp.position));
  return kept.length === camps.length ? camps : kept;
}
