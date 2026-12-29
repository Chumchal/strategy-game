import { MOBILIZATION, PATROL, THREATS, UNITS } from "@/config/military";
import { UNIT_KEYS } from "@/core/types/game";
import type {
  Army,
  Garrison,
  MilitaryStats,
  ResourceAmounts,
  Settlement,
  SettlementBuilding,
  SettlementMilitary,
  ThreatKind,
  UnitKey,
} from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { getBuildingConfig, getLevelConfig } from "@/features/buildings/utils/configUtils";
import { getAdjacencyBonus } from "@/features/grids/utils/adjacencyUtils";
import { getLegateDefenseBonus, getMobilizationSpeed } from "./legateBonusUtils";

export const EMPTY_ARMY: Army = {
  strazci: 0,
  auxilia: 0,
  lucistnici: 0,
  legionari: 0,
  jezdci: 0,
  pretoriani: 0,
};

// Složí novou armádu výpočtem počtu pro každou jednotku
export function mapArmy(getValue: (unit: UnitKey) => number): Army {
  return Object.fromEntries(UNIT_KEYS.map((unit) => [unit, getValue(unit)])) as Army;
}

export function countArmy(army: Army): number {
  return UNIT_KEYS.reduce((sum, unit) => sum + army[unit], 0);
}

export const EMPTY_MILITARY_STATS: MilitaryStats = {
  battlesWon: 0,
  battlesLost: 0,
  expeditionsDone: 0,
  campsDestroyed: 0,
  leadersDefeated: 0,
  barbariansRepelled: 0,
  revoltsSuppressed: 0,
  gloria: 0,
  triumphs: 0,
};

// Výchozí vojenský stav nového sídla
export function createMilitaryState(): SettlementMilitary {
  return {
    army: { ...EMPTY_ARMY },
    recruitProgress: {},
    desertProgress: 0,
    security: 100,
    nextThreatIn: null,
    attacks: 0,
    patrolShare: 0,
    expeditionCooldowns: {},
    revoltPressure: 0,
    triumphSeconds: 0,
    triumphCooldown: 0,
    garrisons: [],
  };
}

// Budova, která funguje: není pozastavená ani poškozená
export function isBuildingActive(building: SettlementBuilding): boolean {
  return !building.paused && !building.damaged;
}

// Souhrn vojenských účinků budov sídla
export interface MilitaryEffects {
  // Kapacita funkčních budov; jednotky nad ní jsou „na dovolené“
  capacity: Army;
  // Kapacita všech budov včetně pozastavených; nad ní se jednotky rozpustí
  totalCapacity: Army;
  defenseBonus: number;
  hasWall: boolean;
  unitStrengthBonus: number;
  warningBonus: number;
  securityBonus: number;
  lossReduction: number;
  recruitSpeedBonus: number;
  barbarianDefenseBonus: number;
  barbarianDelay: number;
}

/**
 * Sečte vojenské účinky budov sídla. Bonusy funkčních budov upravuje sousedství; obrana
 * z opevnění (palisáda kolem sídla, hradby kolem centra) se sčítá, ze snížení ztrát se bere
 * nejvyšší hodnota.
 * @param {Settlement} settlement - Posuzované sídlo.
 * @returns {MilitaryEffects} - Kapacity jednotek a bonusy obrany.
 */
export function getMilitaryEffects(settlement: Settlement): MilitaryEffects {
  const effects: MilitaryEffects = {
    capacity: { ...EMPTY_ARMY },
    totalCapacity: { ...EMPTY_ARMY },
    defenseBonus: 0,
    hasWall: false,
    unitStrengthBonus: 0,
    warningBonus: 0,
    securityBonus: 0,
    lossReduction: 0,
    recruitSpeedBonus: 0,
    barbarianDefenseBonus: 0,
    barbarianDelay: 0,
  };

  for (const building of settlement.buildings) {
    const config = getBuildingConfig(building.buildingKey);
    const military = config && getLevelConfig(config, building.level)?.military;
    if (!config || !military) continue;

    for (const [unit, count] of Object.entries(military.garrison ?? {}) as [UnitKey, number][]) {
      effects.totalCapacity[unit] += count;
      if (isBuildingActive(building)) effects.capacity[unit] += count;
    }
    if (!isBuildingActive(building)) continue;

    const factor = 1 + getAdjacencyBonus(settlement, building);
    effects.defenseBonus += (military.defenseBonus ?? 0) * factor;
    if (config.isWall) effects.hasWall = true;
    effects.unitStrengthBonus += (military.unitStrengthBonus ?? 0) * factor;
    effects.warningBonus += military.warningBonus ?? 0;
    effects.securityBonus += military.securityBonus ?? 0;
    effects.lossReduction = Math.max(effects.lossReduction, military.lossReduction ?? 0);
    effects.recruitSpeedBonus += (military.recruitSpeedBonus ?? 0) * factor;
    effects.barbarianDefenseBonus += (military.barbarianDefenseBonus ?? 0) * factor;
    effects.barbarianDelay = Math.max(effects.barbarianDelay, military.barbarianDelay ?? 0);
  }

  return effects;
}

// Jednotky ve službě: nejvýš tolik, kolik pojmou funkční budovy
export function getActiveArmy(settlement: Settlement, effects = getMilitaryEffects(settlement)) {
  return mapArmy((unit) => Math.min(settlement.military.army[unit], effects.capacity[unit]));
}

// Jednotky ve službě, které jsou doma (ne na výpravě, u tábora banditů ani v posádce jinde)
export function getHomeArmy(settlement: Settlement, effects = getMilitaryEffects(settlement)) {
  const active = getActiveArmy(settlement, effects);
  const { expedition, mission } = settlement.military;
  const away = getGarrisonedArmy(settlement);
  return mapArmy((unit) =>
    Math.max(
      0,
      active[unit] - (expedition?.units[unit] ?? 0) - (mission?.units[unit] ?? 0) - away[unit]
    )
  );
}

// Jednotky doma, které hlídkují v okolí
export function getPatrolArmy(settlement: Settlement, effects = getMilitaryEffects(settlement)) {
  const home = getHomeArmy(settlement, effects);
  return mapArmy((unit) => Math.floor(home[unit] * settlement.military.patrolShare));
}

// Síla jedné jednotky; při obraně sídla navíc pomáhá opevnění
export function getUnitStrength(unit: UnitKey, effects: MilitaryEffects, defending = true): number {
  const { strength, wallMultiplier = 1 } = UNITS[unit];
  const wall = defending && effects.hasWall ? wallMultiplier : 1;
  return strength * (1 + effects.unitStrengthBonus) * wall;
}

// Síla jednotky proti dané hrozbě: proti povstání hradby nepomáhají, pretoriáni ano
function getUnitStrengthAgainst(unit: UnitKey, effects: MilitaryEffects, kind: ThreatKind) {
  const strength = getUnitStrength(unit, effects, THREATS[kind].wallsHelp);
  return kind === "revolt" ? strength * (UNITS[unit].revoltMultiplier ?? 1) : strength;
}

// Posádka dorazila na místo a brání hostitelské sídlo
// Jednotky sídla ve všech jeho posádkách, včetně těch na cestě
export function getGarrisonedArmy(settlement: Settlement): Army {
  const garrisons = settlement.military.garrisons ?? [];
  return mapArmy((unit) => garrisons.reduce((sum, g) => sum + g.units[unit], 0));
}

export function isGarrisonStationed(garrison: Garrison | undefined): garrison is Garrison {
  return !!garrison && !garrison.returning && garrison.travelLeft <= 0;
}

// Posádky z jiných sídel, které hostitelské sídlo právě brání
export function getStationedGarrisons(hostId: string, settlements: Settlement[]) {
  return settlements.flatMap((s) => {
    return (s.military.garrisons ?? [])
      .filter((g) => isGarrisonStationed(g) && g.hostId === hostId)
      .map((g) => ({ ownerId: s.id, ownerName: s.name, garrisonId: g.id, units: g.units }));
  });
}

// Mobilizovaný podíl plebejců sídla (0–1)
export function getMobilizationShare(settlement: Settlement): number {
  return settlement.military.mobilization ?? 0;
}

// Hráčem zvolená úroveň mobilizace (0–1), ke které se skutečný podíl blíží
export function getMobilizationTarget(settlement: Settlement): number {
  return settlement.military.mobilizationTarget ?? getMobilizationShare(settlement);
}

// Změna mobilizovaného podílu za jednu herní sekundu: kladná při mobilizaci, záporná při propouštění
function getMobilizationRate(share: number, target: number): number {
  if (target > share) return 0.1 / MOBILIZATION.mobilizeSecondsPer10Percent;
  if (target < share) return -0.1 / MOBILIZATION.demobilizeSecondsPer10Percent;
  return 0;
}

/**
 * Posune mobilizovaný podíl o uplynulý herní čas směrem ke zvolené úrovni.
 * @param {Settlement} settlement - Sídlo.
 * @param {number} gameSeconds - Uplynulé herní sekundy.
 * @returns {number} - Nový mobilizovaný podíl.
 */
export function advanceMobilizationShare(settlement: Settlement, gameSeconds: number): number {
  const share = getMobilizationShare(settlement);
  const target = getMobilizationTarget(settlement);
  const next =
    share + getMobilizationRate(share, target) * getMobilizationSpeed(settlement) * gameSeconds;
  return target > share ? Math.min(target, next) : Math.max(target, next);
}

// Herní sekundy do dokončení mobilizace nebo propuštění; 0 = podíl odpovídá zvolené úrovni
export function getMobilizationSecondsLeft(settlement: Settlement): number {
  const share = getMobilizationShare(settlement);
  const rate =
    getMobilizationRate(share, getMobilizationTarget(settlement)) *
    getMobilizationSpeed(settlement);
  return rate === 0 ? 0 : (getMobilizationTarget(settlement) - share) / rate;
}

// Počet mobilizovaných plebejců
export function getMobilizedCount(settlement: Settlement): number {
  return Math.floor(settlement.population.plebejci * getMobilizationShare(settlement));
}

// Síla jednoho mobilizovaného plebejce: část síly strážce, se zbrojnicí a cvičištěm
export function getMilitiaStrength(effects: MilitaryEffects): number {
  return UNITS.strazci.strength * MOBILIZATION.strengthRatio * (1 + effects.unitStrengthBonus);
}

/**
 * Spočítá sílu obrany sídla proti dané hrozbě. Hlídky brání jen částí síly, oddíl na výpravě
 * a posádka v cizím sídle vůbec; posádky jiných sídel a mobilizovaní plebejci naopak pomáhají.
 * Výsledek násobí legát, který v sídle působí.
 * @param {Settlement} settlement - Bráněné sídlo.
 * @param {Settlement[]} settlements - Všechna sídla, kvůli posádkám; bez nich se nepočítají.
 * @param {ThreatKind} kind - Druh hrozby; určuje, zda platí hradby a bonusy proti barbarům.
 * @returns {number} - Celková síla obrany.
 */
export function getDefenseStrength(
  settlement: Settlement,
  settlements: Settlement[] = [],
  kind: ThreatKind = "bandits"
): number {
  const effects = getMilitaryEffects(settlement);
  const home = getHomeArmy(settlement, effects);
  const patrol = getPatrolArmy(settlement, effects);
  const own = UNIT_KEYS.reduce((sum, unit) => {
    const defending = home[unit] - patrol[unit] + patrol[unit] * PATROL.defenseShare;
    return sum + defending * getUnitStrengthAgainst(unit, effects, kind);
  }, 0);
  const militia = getMobilizedCount(settlement) * getMilitiaStrength(effects);
  const guests = getStationedGarrisons(settlement.id, settlements).reduce(
    (sum, { units }) =>
      sum +
      UNIT_KEYS.reduce(
        (s, unit) => s + units[unit] * getUnitStrengthAgainst(unit, effects, kind),
        0
      ),
    0
  );
  const bonus =
    (THREATS[kind].wallsHelp ? effects.defenseBonus : 0) +
    (kind === "barbarians" ? effects.barbarianDefenseBonus : 0);
  return (own + militia + guests) * (1 + bonus) * (1 + getLegateDefenseBonus(settlement).strength);
}

// Síla oddílu mimo sídlo, bez opevnění a obranných bonusů
export function getDetachmentStrength(units: Army, effects: MilitaryEffects): number {
  return UNIT_KEYS.reduce(
    (sum, unit) => sum + units[unit] * getUnitStrength(unit, effects, false),
    0
  );
}

// Síla hlídek; jezdci hlídkují vícekrát účinněji
export function getPatrolPower(settlement: Settlement): number {
  const effects = getMilitaryEffects(settlement);
  const patrol = getPatrolArmy(settlement, effects);
  return UNIT_KEYS.reduce((sum, unit) => {
    const multiplier = unit === "jezdci" ? PATROL.cavalryMultiplier : 1;
    return sum + patrol[unit] * getUnitStrength(unit, effects, false) * multiplier;
  }, 0);
}

// Spotřeba jídla jednotek ve službě za sekundu
export function getArmyFoodConsumption(settlement: Settlement): number {
  const army = getActiveArmy(settlement);
  return UNIT_KEYS.reduce((sum, unit) => sum + army[unit] * UNITS[unit].food, 0);
}

// Žold jednotek ve službě za minutu
export function getArmyUpkeep(settlement: Settlement): ResourceAmounts {
  const army = getActiveArmy(settlement);
  const total: ResourceAmounts = {};
  for (const unit of UNIT_KEYS) {
    for (const [key, amount] of getResourceEntries(UNITS[unit].upkeep)) {
      total[key] = (total[key] ?? 0) + army[unit] * (amount ?? 0);
    }
  }
  return total;
}

// Vojenské účinky úrovně budovy jako text, např. "Kapacita: 6 strážců"
export function getMilitaryEffectLabels(buildingKey: string, level: number): string[] {
  const config = getBuildingConfig(buildingKey);
  const military = config && getLevelConfig(config, level)?.military;
  if (!military) return [];

  const percent = (value: number) => `+${Math.round(value * 100)} %`;
  const labels = Object.entries(military.garrison ?? {}).map(
    ([unit, count]) => `Kapacita: ${count} × ${UNITS[unit as UnitKey].label}`
  );
  if (military.defenseBonus) labels.push(`Obrana sídla ${percent(military.defenseBonus)}`);
  if (military.unitStrengthBonus) {
    labels.push(`Síla jednotek ${percent(military.unitStrengthBonus)}`);
  }
  if (military.warningBonus) labels.push(`Varování před útokem +${military.warningBonus} s`);
  if (military.securityBonus) labels.push(`Bezpečnost +${military.securityBonus}`);
  if (military.lossReduction) {
    labels.push(`Ztráty v boji −${Math.round(military.lossReduction * 100)} %`);
  }
  if (military.recruitSpeedBonus) labels.push(`Nábor ${percent(military.recruitSpeedBonus)}`);
  if (military.barbarianDefenseBonus) {
    labels.push(`Obrana proti barbarům ${percent(military.barbarianDefenseBonus)}`);
  }
  if (military.barbarianDelay) {
    labels.push(`Nájezdy barbarů řidčeji o ${Math.round(military.barbarianDelay * 100)} %`);
  }
  return labels;
}
