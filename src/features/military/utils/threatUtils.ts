import { BATTLE, HARASSMENT, PATROL, REVOLT, SECURITY, THREATS } from "@/config/military";
import { AGE_ORDER, UNIT_KEYS } from "@/core/types/game";
import type {
  Army,
  ResourceAmounts,
  Resources,
  Settlement,
  Threat,
  ThreatKind,
} from "@/core/types/game";
import { countPeople } from "@/core/utils/population";
import { getResourceEntries } from "@/core/utils/resources";
import { getBuildCost } from "@/features/buildings/utils/configUtils";
import {
  getDefenseStrength,
  getHomeArmy,
  getMilitaryEffects,
  getPatrolPower,
  getStationedGarrisons,
  mapArmy,
} from "./armyUtils";
import { getLegateDefenseBonus } from "./legateBonusUtils";

// Náhodné číslo 0–1; předává se zvenku, aby přechody stavu zůstaly čisté
export type Rng = () => number;

function randomBetween([min, max]: [number, number], rng: Rng): number {
  return min + (max - min) * rng();
}

function isAgeReached(settlement: Settlement, minAge: Settlement["age"]): boolean {
  return AGE_ORDER.indexOf(settlement.age) >= AGE_ORDER.indexOf(minAge);
}

export function isThreatened(settlement: Settlement, kind: ThreatKind = "bandits"): boolean {
  return isAgeReached(settlement, THREATS[kind].minAge);
}

// Průměrná síla útoku, se kterou sídlo musí počítat; povstání sílí s počtem otroků
export function getExpectedThreat(settlement: Settlement, kind: ThreatKind = "bandits"): number {
  const config = THREATS[kind];
  const base = config.baseStrength[settlement.age] ?? 0;
  const people =
    kind === "revolt" ? settlement.population.otroci : countPeople(settlement.population);
  return base + people * config.strengthPerPerson;
}

// Pokrytí okolí hlídkami 0–1, bez ohledu na tábory banditů
function getPatrolCoverage(settlement: Settlement): number {
  if (!isThreatened(settlement)) return 0;
  const needed = getExpectedThreat(settlement) * PATROL.powerPerThreat;
  return needed > 0 ? Math.min(1, getPatrolPower(settlement) / needed) : 0;
}

// Jak silně tábory v okolí sídlo obtěžují: počet táborů tlumený hlídkami
export function getHarassmentLevel(settlement: Settlement): number {
  const camps = settlement.military.harassment?.camps ?? 0;
  return camps * (1 - getPatrolCoverage(settlement) * HARASSMENT.patrolDamping);
}

// Bezpečnost cest 0–1: jak dobře hlídky pokrývají okolí sídla, sníženo o tábory banditů
export function getRoadSafety(settlement: Settlement): number {
  const harassment = getHarassmentLevel(settlement) * HARASSMENT.roadSafetyPenalty;
  return Math.max(0, getPatrolCoverage(settlement) - harassment);
}

// Lepší kurz obchodu díky bezpečným cestám (0.15 = +15 %)
export function getTradeBonus(settlement: Settlement): number {
  return getRoadSafety(settlement) * PATROL.tradeBonus;
}

/**
 * Bezpečnost, ke které sídlo směřuje: poměr obrany k očekávanému nájezdu banditů plus bonusy
 * budov a hlídek, minus obtěžování tábory v okolí.
 * @param {Settlement} settlement - Posuzované sídlo.
 * @param {Settlement[]} settlements - Všechna sídla, kvůli posádkám.
 * @returns {number} - Cílová bezpečnost 0–100.
 */
export function getTargetSecurity(settlement: Settlement, settlements: Settlement[] = []): number {
  if (!isThreatened(settlement)) return SECURITY.safeValue;
  const expected = getExpectedThreat(settlement);
  const ratio = expected > 0 ? getDefenseStrength(settlement, settlements) / expected : 1;
  const bonus =
    getMilitaryEffects(settlement).securityBonus + getRoadSafety(settlement) * PATROL.securityBonus;
  const harassment = getHarassmentLevel(settlement) * HARASSMENT.securityPenalty;
  return Math.max(0, Math.min(100, ratio * SECURITY.atEqualStrength + bonus - harassment));
}

// Herní sekundy do dalšího útoku
export function rollThreatInterval(kind: ThreatKind, rng: Rng): number {
  return Math.round(randomBetween(THREATS[kind].interval, rng));
}

// Vysoká bezpečnost zpomaluje odpočet do dalšího útoku až na polovinu
export function getThreatCountdownStep(security: number, gameSpeed: number): number {
  return gameSpeed / (1 + security / 100);
}

/**
 * Vytvoří ohlášený útok na sídlo.
 * @param {Settlement} settlement - Napadené sídlo.
 * @param {ThreatKind} kind - Druh hrozby.
 * @param {boolean} isFirst - První útok je záměrně slabší.
 * @param {Rng} rng - Zdroj náhody.
 * @param {object} camp - Tábor banditů, ze kterého útok vychází; jeho síla nahradí očekávanou.
 * @returns {Threat} - Útok s odpočtem varování.
 */
export function createThreat(
  settlement: Settlement,
  kind: ThreatKind,
  isFirst: boolean,
  rng: Rng,
  camp?: { id: string; strength: number }
): Threat {
  const config = THREATS[kind];
  const multiplier =
    randomBetween(config.randomness, rng) * (isFirst ? config.firstAttackMultiplier : 1);
  const warningSeconds = config.warningSeconds + getMilitaryEffects(settlement).warningBonus;
  return {
    kind,
    strength: Math.max(
      1,
      Math.round((camp?.strength ?? getExpectedThreat(settlement, kind)) * multiplier)
    ),
    secondsLeft: warningSeconds,
    warningSeconds,
    campId: camp?.id,
  };
}

export interface BattleResult {
  won: boolean;
  defense: number;
  attack: number;
  // Padlé jednotky sídla podle druhu
  losses: Army;
  // Padlí z posádek jiných sídel
  garrisonLosses: { ownerId: string; garrisonId: string; losses: Army }[];
  // Kořist při vítězství, nebo ztracené suroviny při porážce (kladná čísla)
  resources: ResourceAmounts;
  // Zajatí otroci při vítězství
  captives: number;
  // Získané body slávy
  gloria: number;
  // Otroci, kteří po povstání utekli
  fled: number;
  // Id poškozených budov při porážce
  damagedBuildingIds: string[];
}

export function getLossRate(won: boolean, ratio: number, rng: Rng): number {
  if (won) {
    const rate = BATTLE.winLossMax - (ratio - 1) * BATTLE.winLossPerRatio;
    return Math.max(BATTLE.winLossMin, Math.min(BATTLE.winLossMax, rate));
  }
  return BATTLE.defeatLossMin + rng() * BATTLE.defeatLossSpread;
}

function getLoot(settlement: Settlement, threat: Threat): ResourceAmounts {
  const config = THREATS[threat.kind];
  const loot: ResourceAmounts = {};
  for (const [key, perStrength] of getResourceEntries(config.lootPerStrength)) {
    if (key === "stribro" && !isAgeReached(settlement, config.silverLootFromAge)) continue;
    const amount = Math.floor(threat.strength * (perStrength ?? 0));
    if (amount > 0) loot[key] = amount;
  }
  return loot;
}

function getPlunder(
  settlement: Settlement,
  resources: Resources,
  ratio: number,
  kind: ThreatKind
): ResourceAmounts {
  const share =
    (BATTLE.resourceLossBase + BATTLE.resourceLossExtra * (1 - ratio)) *
    THREATS[kind].plunderMultiplier;
  const keys: (keyof Resources)[] = [...BATTLE.plunderedResources];
  if (isAgeReached(settlement, BATTLE.plunderSilverFromAge)) keys.push("stribro");
  const plunder: ResourceAmounts = {};
  for (const key of keys) {
    const amount = Math.floor(resources[key] * share);
    if (amount > 0) plunder[key] = amount;
  }
  return plunder;
}

// Náhodně vybrané nepoškozené budovy
function pickDamagedBuildings(settlement: Settlement, count: number, rng: Rng): string[] {
  const candidates = settlement.buildings.filter((b) => !b.damaged).map((b) => b.id);
  const picked: string[] = [];
  while (picked.length < count && candidates.length > 0) {
    picked.push(candidates.splice(Math.floor(rng() * candidates.length), 1)[0]);
  }
  return picked;
}

/**
 * Vyhodnotí útok na sídlo podle poměru síly obrany a útočníků.
 * @param {Settlement} settlement - Bráněné sídlo.
 * @param {Settlement[]} settlements - Všechna sídla, kvůli posádkám, které sídlo brání.
 * @param {Threat} threat - Útok, který právě dorazil.
 * @param {Resources} resources - Zásoby hráče, ze kterých se při porážce ztrácí.
 * @param {Rng} rng - Zdroj náhody.
 * @returns {BattleResult} - Výsledek boje; stav hry nemění.
 */
export function resolveBattle(
  settlement: Settlement,
  settlements: Settlement[],
  threat: Threat,
  resources: Resources,
  rng: Rng
): BattleResult {
  const config = THREATS[threat.kind];
  const effects = getMilitaryEffects(settlement);
  const defense = getDefenseStrength(settlement, settlements, threat.kind);
  const ratio = defense / threat.strength;
  const won = ratio >= 1;
  const lossReduction = effects.lossReduction + getLegateDefenseBonus(settlement).lossReduction;
  const lossRate = getLossRate(won, ratio, rng) * (1 - lossReduction);
  const applyRate = (units: Army) => mapArmy((unit) => Math.round(units[unit] * lossRate));
  // Bojují jen jednotky doma a posádky; oddíl na výpravě útok nezasáhne
  const losses = applyRate(getHomeArmy(settlement, effects));
  const garrisonLosses = getStationedGarrisons(settlement.id, settlements).map(
    ({ ownerId, garrisonId, units }) => ({ ownerId, garrisonId, losses: applyRate(units) })
  );
  const base = { won, defense, attack: threat.strength, losses, garrisonLosses };

  if (won) {
    return {
      ...base,
      resources: getLoot(settlement, threat),
      captives: Math.floor(threat.strength * config.captivesPerStrength),
      gloria: Math.max(
        config.gloriaPerStrength > 0 ? 1 : 0,
        Math.round(threat.strength * config.gloriaPerStrength)
      ),
      fled: 0,
      damagedBuildingIds: [],
    };
  }

  return {
    ...base,
    resources: getPlunder(settlement, resources, ratio, threat.kind),
    captives: 0,
    gloria: 0,
    fled:
      threat.kind === "revolt" ? Math.floor(settlement.population.otroci * REVOLT.fleeingShare) : 0,
    damagedBuildingIds: pickDamagedBuildings(settlement, config.damagedBuildings, rng),
  };
}

// Jednotky po odečtení ztrát
export function applyLosses(army: Army, losses: Army): Army {
  return mapArmy((unit) => Math.max(0, army[unit] - losses[unit]));
}

export function hasLosses(losses: Army): boolean {
  return UNIT_KEYS.some((unit) => losses[unit] > 0);
}

// Cena opravy poškozené budovy: část ceny její aktuální úrovně
export function getRepairCost(buildingKey: string, level: number): ResourceAmounts {
  const cost = getBuildCost(buildingKey, level);
  return Object.fromEntries(
    getResourceEntries(cost).map(([key, amount]) => [
      key,
      Math.ceil((amount ?? 0) * BATTLE.repairCostRatio),
    ])
  ) as ResourceAmounts;
}
