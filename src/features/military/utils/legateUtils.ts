import { LEGATE, LEGATE_NAMES, LEGATE_ORDERS, LEGATE_SPECIALTIES } from "@/config/legate";
import { MOBILIZATION } from "@/config/military";
import { TRAVEL } from "@/config/map";
import type {
  Army,
  GameState,
  HexCoord,
  Legate,
  LegateActivity,
  LegateSpecialtyId,
  ResourceAmounts,
  Settlement,
} from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { canAfford } from "@/features/buildings/utils/requirementUtils";
import { hashText, shuffleBySeed } from "@/features/map/utils/terrainUtils";
import { getJourney, getTravellerPosition, getTravelRoute } from "@/features/map/utils/travelUtils";
import type { Journey } from "@/features/map/utils/travelUtils";
import { formatResourceAmounts } from "@/shared/utils/format";
import { getDefenseStrength, getHomeArmy, isBuildingActive, mapArmy } from "./armyUtils";
import { getCampEstimate, getMissionBlocker, getReachableCamps } from "./banditCampUtils";
import { getUnitsStrength, hasUnits } from "./expeditionUtils";
import { formatCountdown } from "./formatUtils";
import { getHomeLegate } from "./legateBonusUtils";
import { getRoadSafety, getTargetSecurity } from "./threatUtils";

export interface LegateLocation {
  legate: Legate;
  // Sídlo, ve kterém legát je nebo do kterého cestuje
  settlement: Settlement;
}

// Jediný legát říše
export function findLegate(settlements: Settlement[]): LegateLocation | null {
  const settlement = settlements.find((s) => s.military.legate);
  const legate = settlement?.military.legate;
  return settlement && legate ? { legate, settlement } : null;
}

// Úroveň nejlepší funkční Kůrie v říši, 0 = žádná
export function getCuriaLevel(settlements: Settlement[]): number {
  return Math.max(
    0,
    ...settlements
      .flatMap((s) => s.buildings)
      .filter((b) => b.buildingKey === LEGATE.buildingKey && isBuildingActive(b))
      .map((b) => b.level)
  );
}

export function isActivityUnlocked(settlements: Settlement[], activity: LegateActivity): boolean {
  return getCuriaLevel(settlements) >= LEGATE.activityLevels[activity];
}

// Zda činnost v sídle právě řídí legát, a hráč ji proto nenastavuje
export function isManagedByLegate(
  settlement: Settlement,
  settlements: Settlement[],
  activity: LegateActivity
): boolean {
  return (
    getHomeLegate(settlement)?.orders[activity] === true &&
    isActivityUnlocked(settlements, activity)
  );
}

// Plat za herní minutu; bez Kůrie se neplatí
export function getLegateSalary(settlements: Settlement[]): ResourceAmounts {
  return findLegate(settlements) && getCuriaLevel(settlements) > 0 ? LEGATE.salary : {};
}

export function canPayLegate({ resources, settlements }: GameState): boolean {
  return (
    getCuriaLevel(settlements) > 0 &&
    getResourceEntries(LEGATE.salary).every(([key]) => resources[key] > 0)
  );
}

export interface LegateCandidate {
  name: string;
  specialty: LegateSpecialtyId;
}

// Kandidáti, každý s jinou odborností; mění se jen po najmutí
export function getLegateCandidates(state: GameState): LegateCandidate[] {
  const seed = hashText(`${state.createdAt}-legate`);
  const round = state.legatesHired ?? 0;
  const names = shuffleBySeed(LEGATE_NAMES, seed + 1, round);
  const specialties = Object.keys(LEGATE_SPECIALTIES) as LegateSpecialtyId[];
  return shuffleBySeed(specialties, seed + 2, round)
    .slice(0, LEGATE.candidates)
    .map((specialty, i) => ({ specialty, name: names[i] }));
}

// Důvod, proč teď nelze najmout legáta, jinak null
export function getLegateHireBlocker({ settlements, resources }: GameState): string | null {
  if (findLegate(settlements)) return "Říše už legáta má";
  if (getCuriaLevel(settlements) === 0) return "Vyžaduje funkční Kůrii";
  if (!canAfford(resources, LEGATE.hireCost)) {
    return `Najmutí stojí ${formatResourceAmounts(LEGATE.hireCost)}`;
  }
  return null;
}

// Důvod, proč legáta teď nelze poslat jinam, jinak null
export function getLegateAssignBlocker({ settlements }: GameState): string | null {
  const location = findLegate(settlements);
  if (!location) return "Říše nemá legáta";
  return location.legate.leading ? "Vede oddíl, poslat ho jinam půjde až po návratu" : null;
}

// Trasa legáta na cestě a její uražený podíl; null, když necestuje
export function getLegateJourney({ map, settlements }: GameState): Journey | null {
  const location = findLegate(settlements);
  return location && getJourney(map, location.settlement.id, location.legate);
}

export function getLegatePosition({ map, settlements }: GameState): HexCoord | null {
  const location = findLegate(settlements);
  return location && getTravellerPosition(map, location.settlement.id, location.legate);
}

// Herní sekundy cesty legáta do sídla z místa, kde právě je
export function getLegateTravelTime(state: GameState, settlementId: string): number {
  const from = getLegatePosition(state);
  const to = state.map?.positions[settlementId];
  if (!state.map || !from || !to) return TRAVEL.minSeconds;
  return getTravelRoute(state.map, from, to).seconds;
}

// Co legát právě dělá nebo proč nepůsobí
export function describeLegate(state: GameState): string {
  const location = findLegate(state.settlements);
  if (!location) return "Říše nemá legáta";
  const { legate, settlement } = location;
  const injury = `zraněný, uzdraví se za ${formatCountdown(legate.injuredFor)}`;
  if (legate.secondsLeft > 0) {
    const travel = `Je na cestě, dorazí za ${formatCountdown(legate.secondsLeft)}`;
    return legate.injuredFor > 0 ? `${travel}; je ${injury}` : travel;
  }
  if (legate.injuredFor > 0) return `Je ${injury}`;
  if (getCuriaLevel(state.settlements) === 0) return "Nepůsobí, vyžaduje funkční Kůrii";
  if (!legate.ready) return "Nepůsobí, v pokladně není zlato na jeho plat";
  if (legate.leading === "mission") return "Vede oddíl proti banditům";
  if (legate.leading) return "Vede výpravu";
  return settlement.military.threat ? "Připravuje obranu sídla" : "Velí v sídle";
}

// Zda legát nepůsobí z důvodu, který může hráč napravit nebo který oslabuje obranu
export function isLegateIdle({ legate }: LegateLocation): boolean {
  return legate.injuredFor > 0 || !legate.ready;
}

// ---- Rozhodování legáta ----

function withMilitary(settlement: Settlement, patch: Partial<Settlement["military"]>): Settlement {
  return { ...settlement, military: { ...settlement.military, ...patch } };
}

// V klidu podíl s nejvyšší cílovou bezpečností, při shodě s bezpečnějšími cestami; před útokem 0
export function choosePatrolShare(settlement: Settlement, settlements: Settlement[]): number {
  if (settlement.military.threat) return 0;
  const steps = Math.round(1 / LEGATE_ORDERS.patrolStep);
  let best = { share: 0, security: -1, roads: -1 };
  for (let i = 0; i <= steps; i++) {
    const share = i / steps;
    const variant = withMilitary(settlement, { patrolShare: share });
    const security = getTargetSecurity(variant, settlements);
    const roads = getRoadSafety(variant);
    if (security > best.security || (security === best.security && roads > best.roads)) {
      best = { share, security, roads };
    }
  }
  return best.share;
}

// Nejnižší mobilizace, se kterou obrana ohlášený útok bezpečně převýší, jinak nejvyšší; v klidu 0
export function chooseMobilization(settlement: Settlement, settlements: Settlement[]): number {
  const { threat } = settlement.military;
  if (!threat) return 0;
  const isEnough = (mobilization: number) =>
    getDefenseStrength(
      withMilitary(settlement, { mobilization, patrolShare: 0 }),
      settlements,
      threat.kind
    ) >=
    threat.strength * LEGATE_ORDERS.mobilizeRatio;
  const { levels } = MOBILIZATION;
  return levels.find(isEnough) ?? levels[levels.length - 1];
}

/**
 * Vybere tábor banditů, na který legát sám vyrazí, a co nejmenší oddíl s jistou převahou. Sílu
 * tábora zná jen jako hráč, proto počítá s horní mezí odhadu.
 * @param {GameState} state - Aktuální stav hry.
 * @param {Settlement} settlement - Sídlo, ve kterém legát působí.
 * @returns {object | null} - Cílový tábor a oddíl; null, když vyrazit nejde nebo by to bylo riskantní.
 */
export function chooseRaid(
  state: GameState,
  settlement: Settlement
): { campId: string; units: Army } | null {
  const legate = getHomeLegate(settlement);
  if (!legate || settlement.military.threat || state.unpaidReported) return null;
  if (getMissionBlocker(settlement, "raid")) return null;
  const home = getHomeArmy(settlement);
  const steps = Math.round(LEGATE_ORDERS.raidMaxShare * 10);
  const detachments = Array.from({ length: steps }, (_, i) =>
    mapArmy((unit) => Math.floor((home[unit] * (i + 1)) / 10))
  ).filter(hasUnits);

  for (const camp of getReachableCamps(settlement, state.map, state.banditCamps)) {
    const needed = getCampEstimate(camp, 0).max * LEGATE_ORDERS.raidRatio;
    const units = detachments.find((d) => getUnitsStrength(settlement, d, legate) >= needed);
    if (units) return { campId: camp.id, units };
  }
  return null;
}
