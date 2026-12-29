import { LEGATE } from "@/config/legate";
import {
  BATTLE,
  CAMPS,
  EXPEDITIONS,
  REVOLT,
  SECURITY,
  THREATS,
  UNITS,
  UPKEEP,
} from "@/config/military";
import { UNIT_KEYS } from "@/core/types/game";
import type {
  Army,
  GameState,
  Garrison,
  ResourceKey,
  Resources,
  Settlement,
  Threat,
  UnitKey,
} from "@/core/types/game";
import { addPopulation, EMPTY_POPULATION, mapPopulation } from "@/core/utils/population";
import { addResources, getResourceEntries, subtractResources } from "@/core/utils/resources";
import { canAfford, getBuildingName } from "@/features/buildings/utils/buildingUtils";
import { getTerritoryRadius } from "@/features/map/utils/territoryUtils";
import { pickBarbarianTarget } from "@/features/map/utils/threatMapUtils";
import {
  advanceMobilizationShare,
  EMPTY_MILITARY_STATS,
  getActiveArmy,
  getArmyUpkeep,
  getDefenseStrength,
  getMilitaryEffects,
  mapArmy,
} from "@/features/military/utils/armyUtils";
import type { MilitaryEffects } from "@/features/military/utils/armyUtils";
import { applyRaidOutcome, getCampsNear } from "@/features/military/utils/banditCampUtils";
import {
  getHomeLegate,
  getLeadingLegate,
  getLegateRecruitSpeed,
} from "@/features/military/utils/legateBonusUtils";
import { canPayLegate, isActivityUnlocked } from "@/features/military/utils/legateUtils";
import { resolveExpedition } from "@/features/military/utils/expeditionUtils";
import {
  getBattleMessage,
  getExpeditionMessage,
  getWarningMessage,
  UNPAID_MESSAGE,
} from "@/features/military/utils/militaryMessages";
import {
  applyLosses,
  createThreat,
  getTargetSecurity,
  getThreatCountdownStep,
  isThreatened,
  resolveBattle,
  rollThreatInterval,
} from "@/features/military/utils/threatUtils";
import type { Rng } from "@/features/military/utils/threatUtils";
import { advanceCamps, advanceMission, updateHarassment } from "./banditCamps";
import { advanceLegate, applyLegateBattle, runLegate } from "./legate";
import { replaceCamp } from "./militaryContext";
import type { TickContext } from "./militaryContext";
import { appendMessage, patchState } from "./stateHelpers";

function moveTowards(value: number, target: number, step: number): number {
  return value < target ? Math.min(target, value + step) : Math.max(target, value - step);
}

function countDown(value: number, step: number): number {
  return Math.max(0, value - step);
}

// Suroviny žoldu, na které už nezbývá
function getUnpaidResources(state: GameState): Set<ResourceKey> {
  const unpaid = new Set<ResourceKey>();
  for (const settlement of state.settlements) {
    for (const [key, amount] of getResourceEntries(getArmyUpkeep(settlement))) {
      if ((amount ?? 0) > 0 && state.resources[key] < 1) unpaid.add(key);
    }
  }
  return unpaid;
}

function isUnitUnpaid(unit: UnitKey, unpaid: Set<ResourceKey>): boolean {
  return getResourceEntries(UNITS[unit].upkeep).some(([key]) => unpaid.has(key));
}

interface ArmyUpdate {
  army: Army;
  recruitProgress: Partial<Record<UnitKey, number>>;
  desertProgress: number;
  resources: Resources;
}

/**
 * Doplní jednotky k kapacitě budov, nebo při nevyplaceném žoldu nechá placené jednotky dezertovat.
 * @param {Settlement} settlement - Sídlo, jehož vojsko se mění.
 * @param {MilitaryEffects} effects - Vojenské účinky budov sídla.
 * @param {Resources} resources - Zásoby, ze kterých se platí nábor.
 * @param {Set<ResourceKey>} unpaid - Suroviny žoldu, které došly.
 * @param {number} gameSpeed - Rychlost hry; volá se jednou za sekundu.
 * @returns {ArmyUpdate} - Nové jednotky, rozpracovaný nábor a zbylé zásoby.
 */
function updateArmy(
  settlement: Settlement,
  effects: MilitaryEffects,
  resources: Resources,
  unpaid: Set<ResourceKey>,
  gameSpeed: number
): ArmyUpdate {
  const { military } = settlement;
  // Po demolici budovy se jednotky nad kapacitou rozpustí
  const army = mapArmy((unit) => Math.min(military.army[unit], effects.totalCapacity[unit]));

  if (unpaid.size > 0) {
    const active = getActiveArmy({ ...settlement, military: { ...military, army } }, effects);
    const unpaidUnits = UNIT_KEYS.filter((u) => active[u] > 0 && isUnitUnpaid(u, unpaid));
    const unpaidCount = unpaidUnits.reduce((sum, u) => sum + active[u], 0);
    let desertProgress =
      military.desertProgress + (unpaidCount * UPKEEP.desertionPerMinute * gameSpeed) / 60;
    while (desertProgress >= 1 && unpaidUnits.some((u) => army[u] > 0)) {
      const largest = unpaidUnits.reduce((a, b) => (army[b] > army[a] ? b : a));
      army[largest] -= 1;
      desertProgress -= 1;
    }
    if (unpaidCount === 0) desertProgress = 0;
    return { army, recruitProgress: {}, desertProgress, resources };
  }

  const recruitProgress: Partial<Record<UnitKey, number>> = {};
  const recruitSpeed = 1 + effects.recruitSpeedBonus + getLegateRecruitSpeed(settlement);
  let remaining = resources;
  for (const unit of UNIT_KEYS) {
    if (army[unit] >= effects.capacity[unit]) continue;
    // Pozastavený nábor si rozpracovaného rekruta drží do obnovení
    if (military.recruitPaused?.[unit]) {
      const kept = military.recruitProgress[unit];
      if (kept !== undefined) recruitProgress[unit] = kept;
      continue;
    }
    const { recruitSeconds, recruitCost } = UNITS[unit];
    let progress =
      (military.recruitProgress[unit] ?? 0) + (recruitSpeed * gameSpeed) / recruitSeconds;
    while (progress >= 1 && army[unit] < effects.capacity[unit]) {
      // Bez surovin nábor čeká hotový, dokud na rekruta nebude
      if (!canAfford(remaining, recruitCost)) {
        progress = 1;
        break;
      }
      remaining = subtractResources(remaining, recruitCost);
      army[unit] += 1;
      progress -= 1;
    }
    if (army[unit] < effects.capacity[unit]) recruitProgress[unit] = progress;
  }
  return { army, recruitProgress, desertProgress: 0, resources: remaining };
}

// Odpočet cooldownů a výpravy; po návratu oddílu vyhodnotí její výsledek
function advanceExpedition(settlement: Settlement, ctx: TickContext): Settlement {
  const { military } = settlement;
  const expeditionCooldowns = Object.fromEntries(
    Object.entries(military.expeditionCooldowns)
      .map(([id, seconds]) => [id, (seconds ?? 0) - ctx.gameSpeed])
      .filter(([, seconds]) => (seconds as number) > 0)
  );
  const current = military.expedition;
  const expedition = current && {
    ...current,
    // Dezercí nebo demolicí mohl oddíl prořídnout
    units: mapArmy((unit) => Math.min(current.units[unit], military.army[unit])),
    secondsLeft: current.secondsLeft - ctx.gameSpeed,
  };
  const updated: Settlement = {
    ...settlement,
    military: { ...military, expeditionCooldowns, expedition },
  };
  if (!expedition || expedition.secondsLeft > 0) return updated;

  const result = resolveExpedition(updated, expedition, ctx.rng);
  const config = EXPEDITIONS[expedition.id];
  ctx.resources = addResources(ctx.resources, result.reward);
  ctx.messages = appendMessage(ctx.messages, getExpeditionMessage(updated, expedition.id, result));
  if (result.success) {
    ctx.stats = {
      ...ctx.stats,
      expeditionsDone: ctx.stats.expeditionsDone + 1,
      gloria: ctx.stats.gloria + config.gloria,
    };
  }

  const returned: Settlement = {
    ...updated,
    population: addPopulation(updated.population, { ...EMPTY_POPULATION, ...result.population }),
    military: {
      ...updated.military,
      army: applyLosses(military.army, result.losses),
      expedition: undefined,
    },
  };
  if (!getLeadingLegate(updated, "expedition")) return returned;
  const points = LEGATE.noExperience.includes(expedition.id) ? 0 : LEGATE.points.normal;
  const ratio = result.strength / result.difficulty;
  return applyLegateBattle(returned, { won: result.success, ratio, points }, ctx);
}

// Cesty posádek tam a zpět; posádka bez hostitele se vrací domů okamžitě
function advanceGarrisons(settlement: Settlement, settlements: Settlement[], gameSpeed: number) {
  const { garrisons, army } = settlement.military;
  if (garrisons.length === 0) return settlement;
  // Po ztrátách nebo rozpuštění jednotek se posádky zmenší, aby nepřesáhly vojsko sídla
  const left = { ...army };
  const updated = garrisons.flatMap((garrison) => {
    const hostExists = settlements.some((s) => s.id === garrison.hostId);
    const travelLeft = countDown(garrison.travelLeft, gameSpeed);
    if (!hostExists || (garrison.returning && travelLeft <= 0)) return [];
    const units = mapArmy((unit) => Math.min(garrison.units[unit], left[unit]));
    for (const unit of UNIT_KEYS) left[unit] -= units[unit];
    return [{ ...garrison, units, travelLeft }];
  });
  return {
    ...settlement,
    military: { ...settlement.military, garrisons: mergeArrivedReinforcements(updated) },
  };
}

/**
 * Posily, které dorazily, připojí k jejich posádce. Když posádka mezitím odešla domů nebo zanikla,
 * zůstanou v hostitelském sídle jako samostatná posádka.
 * @param {Garrison[]} garrisons - Posádky a posily sídla po posunu cest.
 * @returns {Garrison[]} - Posádky se sloučenými posilami.
 */
function mergeArrivedReinforcements(garrisons: Garrison[]): Garrison[] {
  const arrived = garrisons.filter((g) => g.reinforces && !g.returning && g.travelLeft <= 0);
  if (arrived.length === 0) return garrisons;
  const merged = new Set<string>();
  const result = garrisons.map((g) => {
    const joining = arrived.filter((r) => r.reinforces === g.id);
    if (joining.length === 0 || g.returning || g.reinforces) return g;
    joining.forEach((r) => merged.add(r.id));
    const units = joining.reduce((sum, r) => mapArmy((u) => sum[u] + r.units[u]), g.units);
    return { ...g, units };
  });
  return result
    .filter((g) => !merged.has(g.id))
    .map((g) => (arrived.includes(g) ? { ...g, reinforces: undefined } : g));
}

// Otroci pod hranicí spokojenosti strádají; po povstání je záporná hodnota dobou klidu
function advanceRevoltPressure(settlement: Settlement, ctx: TickContext): number {
  const { gameSpeed } = ctx;
  const { revoltPressure } = settlement.military;
  if (revoltPressure < 0) return Math.min(0, revoltPressure + gameSpeed);
  if (!ctx.newThreats) return revoltPressure;
  const suffering =
    isThreatened(settlement, "revolt") &&
    settlement.population.otroci >= REVOLT.minSlaves &&
    settlement.satisfaction.otroci < REVOLT.satisfactionBelow;
  return suffering ? revoltPressure + gameSpeed : 0;
}

// Krok 1: vojsko, výpravy, oddíly u táborů, posádky a časovače, které závisí jen na samotném sídle
function advanceSettlement(
  s: Settlement,
  settlements: Settlement[],
  ctx: TickContext,
  unpaid: Set<ResourceKey>
): Settlement {
  const effects = getMilitaryEffects(s);
  const armyUpdate = updateArmy(s, effects, ctx.resources, unpaid, ctx.gameSpeed);
  ctx.resources = armyUpdate.resources;

  let settlement: Settlement = {
    ...s,
    military: {
      ...s.military,
      army: armyUpdate.army,
      recruitProgress: armyUpdate.recruitProgress,
      desertProgress: armyUpdate.desertProgress,
      revoltPressure: advanceRevoltPressure(s, ctx),
      triumphSeconds: countDown(s.military.triumphSeconds, ctx.gameSpeed),
      triumphCooldown: countDown(s.military.triumphCooldown, ctx.gameSpeed),
      mobilization: advanceMobilizationShare(s, ctx.gameSpeed),
    },
  };
  settlement = advanceLegate(settlement, ctx);
  settlement = advanceExpedition(settlement, ctx);
  settlement = advanceMission(settlement, ctx);
  return advanceGarrisons(settlement, settlements, ctx.gameSpeed);
}

/**
 * Krok 2: společný odpočet barbarských nájezdů. Útočí vždy jen na jedno sídlo věku Provincie
 * a vyššího, které zrovna nečelí jinému útoku; častěji na ta u barbarské hranice. Hraniční val
 * odpočet zpomaluje.
 * @returns {object} - Sídla s případně ohlášeným nájezdem a nový odpočet.
 */
function advanceBarbarians(
  state: GameState,
  settlements: Settlement[],
  ctx: TickContext
): { settlements: Settlement[]; nextBarbariansIn: number | null } {
  const eligible = settlements.filter((s) => isThreatened(s, "barbarians"));
  if (eligible.length === 0) return { settlements, nextBarbariansIn: null };

  const current = state.nextBarbariansIn ?? null;
  if (!ctx.newThreats) return { settlements, nextBarbariansIn: current };
  if (current === null) {
    return { settlements, nextBarbariansIn: THREATS.barbarians.firstDelay };
  }
  const delay = Math.max(...eligible.map((s) => getMilitaryEffects(s).barbarianDelay));
  const nextBarbariansIn = current - (ctx.gameSpeed * ctx.frequency) / (1 + delay);
  if (nextBarbariansIn > 0) return { settlements, nextBarbariansIn };

  const targets = eligible.filter((s) => !s.military.threat);
  if (targets.length === 0) return { settlements, nextBarbariansIn: 0 };

  const target = state.map
    ? pickBarbarianTarget(targets, state.map, getTerritoryRadius(state.age), ctx.rng)
    : targets[Math.floor(ctx.rng() * targets.length)];
  const threat = scaleThreat(
    createThreat(target, "barbarians", ctx.stats.barbariansRepelled === 0, ctx.rng),
    ctx
  );
  ctx.messages = appendMessage(
    ctx.messages,
    getWarningMessage(target, threat, getDefenseStrength(target, settlements, "barbarians"))
  );
  return {
    settlements: settlements.map((s) =>
      s.id === target.id ? { ...s, military: { ...s.military, threat } } : s
    ),
    nextBarbariansIn: rollThreatInterval("barbarians", ctx.rng),
  };
}

// Útok dorazil: vyhodnotí boj a promítne ho do sídla, zásob, statistik a zpráv
function resolveThreat(
  settlement: Settlement,
  settlements: Settlement[],
  ctx: TickContext,
  garrisonLosses: Map<string, Army>
): Settlement {
  const { military } = settlement;
  const threat = military.threat;
  if (!threat) return settlement;

  const result = resolveBattle(settlement, settlements, threat, ctx.resources, ctx.rng);
  ctx.resources = result.won
    ? addResources(ctx.resources, result.resources)
    : subtractResources(ctx.resources, result.resources);

  const stats = { ...ctx.stats, gloria: ctx.stats.gloria + result.gloria };
  if (threat.kind === "revolt") {
    if (result.won) stats.revoltsSuppressed += 1;
  } else {
    if (result.won) stats.battlesWon += 1;
    else stats.battlesLost += 1;
    if (result.won && threat.kind === "barbarians") stats.barbariansRepelled += 1;
  }
  ctx.stats = stats;

  for (const { garrisonId, losses } of result.garrisonLosses) {
    const previous = garrisonLosses.get(garrisonId);
    garrisonLosses.set(garrisonId, previous ? mapArmy((u) => previous[u] + losses[u]) : losses);
  }

  const camp = threat.campId && ctx.camps.find((c) => c.id === threat.campId);
  if (camp) {
    replaceCamp(
      ctx,
      camp.id,
      applyRaidOutcome(camp, result.won, result.won ? {} : result.resources)
    );
  }

  const damagedIds = new Set(result.damagedBuildingIds);
  const damagedNames = settlement.buildings
    .filter((b) => damagedIds.has(b.id))
    .map((b) => getBuildingName(b.buildingKey));
  ctx.messages = appendMessage(
    ctx.messages,
    getBattleMessage(settlement, threat.kind, result, damagedNames)
  );

  const satisfaction = result.won
    ? threat.kind === "revolt"
      ? {
          ...settlement.satisfaction,
          otroci: Math.min(
            100,
            settlement.satisfaction.otroci + REVOLT.suppressedSatisfactionBonus
          ),
        }
      : settlement.satisfaction
    : mapPopulation((cls) =>
        Math.max(0, settlement.satisfaction[cls] - BATTLE.satisfactionPenalty)
      );

  const resolved: Settlement = {
    ...settlement,
    population: {
      ...settlement.population,
      otroci: Math.max(0, settlement.population.otroci + result.captives - result.fled),
    },
    buildings: settlement.buildings.map((b) =>
      damagedIds.has(b.id) ? { ...b, damaged: true } : b
    ),
    satisfaction,
    military: {
      ...military,
      army: applyLosses(military.army, result.losses),
      attacks: threat.kind === "bandits" ? military.attacks + 1 : military.attacks,
      nextThreatIn:
        threat.kind === "bandits" ? rollThreatInterval("bandits", ctx.rng) : military.nextThreatIn,
      revoltPressure:
        threat.kind === "revolt" ? -THREATS.revolt.interval[0] : military.revoltPressure,
      threat: undefined,
    },
  };
  if (!getHomeLegate(settlement)) return resolved;
  const points = threat.kind === "barbarians" ? LEGATE.points.major : LEGATE.points.normal;
  const ratio = result.defense / result.attack;
  return applyLegateBattle(resolved, { won: result.won, ratio, points }, ctx);
}

/**
 * Tábor, ze kterého na sídlo vyrazí bandité: nejbližší v dosahu útoku. Útok tábor odhalí.
 * @param {Settlement} settlement - Napadené sídlo.
 * @param {TickContext} ctx - Kontext smyčky s tábory a mapou.
 * @returns {object | null | undefined} - Tábor; null = v dosahu žádný není a útok musí počkat;
 * undefined = hra bez mapy, útok přijde odnikud jako dřív.
 */
function pickAttackingCamp(settlement: Settlement, ctx: TickContext) {
  const position = ctx.map?.positions[settlement.id];
  if (!position) return undefined;
  const camp = getCampsNear(ctx.camps, position, CAMPS.attackRange)[0];
  if (!camp) return null;
  if (camp.hidden) replaceCamp(ctx, camp.id, { ...camp, hidden: false });
  return camp;
}

// Útok zesílený nebo zeslabený podle úrovně útoků v nastavení
function scaleThreat(threat: Threat, ctx: TickContext): Threat {
  if (ctx.strength === 1) return threat;
  return { ...threat, strength: Math.max(1, Math.round(threat.strength * ctx.strength)) };
}

// Ohlásí útok na sídlo a pošle hráči varování; bandity bez tábora v dosahu nechá čekat
function announceThreat(
  settlement: Settlement,
  settlements: Settlement[],
  kind: "bandits" | "revolt",
  ctx: TickContext
): Settlement {
  const camp = kind === "bandits" ? pickAttackingCamp(settlement, ctx) : undefined;
  if (camp === null) return settlement;
  const created = createThreat(
    settlement,
    kind,
    kind === "bandits" && settlement.military.attacks === 0,
    ctx.rng,
    camp
  );
  const threat = kind === "bandits" ? scaleThreat(created, ctx) : created;
  ctx.messages = appendMessage(
    ctx.messages,
    getWarningMessage(settlement, threat, getDefenseStrength(settlement, settlements, kind))
  );
  return {
    ...settlement,
    military: {
      ...settlement.military,
      threat,
      nextThreatIn: kind === "bandits" ? 0 : settlement.military.nextThreatIn,
    },
  };
}

// Krok 3: bezpečnost, odpočet útoků banditů a povstání a vyhodnocení útoků, které dorazily
function advanceThreats(
  settlement: Settlement,
  settlements: Settlement[],
  ctx: TickContext,
  garrisonLosses: Map<string, Army>
): Settlement {
  const security = moveTowards(
    settlement.military.security,
    getTargetSecurity(settlement, settlements),
    SECURITY.changePerSecond * ctx.gameSpeed
  );
  const current: Settlement = { ...settlement, military: { ...settlement.military, security } };
  const { military } = current;

  if (military.threat) {
    const secondsLeft = military.threat.secondsLeft - ctx.gameSpeed;
    if (secondsLeft <= 0) return resolveThreat(current, settlements, ctx, garrisonLosses);
    return { ...current, military: { ...military, threat: { ...military.threat, secondsLeft } } };
  }
  if (!ctx.newThreats) return current;

  if (military.revoltPressure >= THREATS.revolt.firstDelay) {
    return announceThreat(current, settlements, "revolt", ctx);
  }

  if (!isThreatened(current)) {
    return { ...current, military: { ...military, nextThreatIn: null } };
  }
  if (military.nextThreatIn === null) {
    return { ...current, military: { ...military, nextThreatIn: THREATS.bandits.firstDelay } };
  }
  const nextThreatIn = Math.max(
    0,
    military.nextThreatIn - getThreatCountdownStep(security, ctx.gameSpeed) * ctx.frequency
  );
  if (nextThreatIn > 0) return { ...current, military: { ...military, nextThreatIn } };
  return announceThreat(
    { ...current, military: { ...military, nextThreatIn } },
    settlements,
    "bandits",
    ctx
  );
}

// Krok 4: padlí z posádek (podle id posádky) se odečtou domovským sídlům
function applyGarrisonLosses(settlements: Settlement[], losses: Map<string, Army>): Settlement[] {
  if (losses.size === 0) return settlements;
  return settlements.map((s) => {
    if (!s.military.garrisons.some((g) => losses.has(g.id))) return s;
    let army = s.military.army;
    for (const g of s.military.garrisons) {
      const lost = losses.get(g.id);
      if (lost) army = applyLosses(army, lost);
    }
    return {
      ...s,
      military: {
        ...s.military,
        army,
        garrisons: s.military.garrisons.map((g) => {
          const lost = losses.get(g.id);
          return lost ? { ...g, units: applyLosses(g.units, lost) } : g;
        }),
      },
    };
  });
}

function clampResources(resources: Resources): Resources {
  const result = { ...resources };
  for (const key of Object.keys(result) as ResourceKey[]) result[key] = Math.max(0, result[key]);
  return result;
}

// Volby vojenské smyčky
export interface MilitaryTickOptions {
  // Smí vznikat nové útoky; vypíná je nastavení hry a hraní miniher
  newThreats: boolean;
  // Násobiče tempa a síly útoků banditů a barbarů (úroveň útoků v nastavení); výchozí 1
  frequency?: number;
  strength?: number;
  // Smí legát sám vyrazit na tábor banditů; výchozí ano
  legateRaids?: boolean;
}

/**
 * Jedna sekunda vojenské smyčky: nábor a dezerce, výpravy, oddíly u táborů a posádky, vznik
 * a růst táborů banditů, bezpečnost sídel, ohlašování a vyhodnocení útoků banditů, barbarů
 * a povstání.
 * @param {GameState} state - Aktuální stav hry.
 * @param {number} gameSpeed - Rychlost hry; volá se jednou za sekundu.
 * @param {Rng} rng - Zdroj náhody pro sílu a čas útoků.
 * @param {MilitaryTickOptions} options - Zda smí vznikat nové útoky.
 * @returns {GameState} - Nový stav hry.
 */
export function updateMilitary(
  state: GameState,
  gameSpeed: number,
  rng: Rng,
  options: MilitaryTickOptions = { newThreats: true }
): GameState {
  const unpaid = getUnpaidResources(state);
  const ctx: TickContext = {
    resources: state.resources,
    messages: state.messages,
    stats: { ...EMPTY_MILITARY_STATS, ...state.militaryStats },
    camps: state.banditCamps ?? [],
    map: state.map,
    gameSpeed,
    rng,
    newThreats: options.newThreats && (options.frequency ?? 1) > 0,
    frequency: options.frequency ?? 1,
    strength: options.strength ?? 1,
    legateReady: canPayLegate(state),
    legateMobilizes: isActivityUnlocked(state.settlements, "mobilize"),
  };

  let unpaidReported = state.unpaidReported ?? false;
  if (unpaid.size > 0 && !unpaidReported) {
    unpaidReported = true;
    ctx.messages = appendMessage(ctx.messages, UNPAID_MESSAGE);
  } else if (unpaid.size === 0) {
    unpaidReported = false;
  }

  const advanced = state.settlements.map((s) =>
    advanceSettlement(s, state.settlements, ctx, unpaid)
  );
  const barbarians = advanceBarbarians(state, advanced, ctx);
  const nextCampIn = advanceCamps(state, barbarians.settlements, ctx);
  const garrisonLosses = new Map<string, Army>();
  const withThreats = barbarians.settlements.map((s) =>
    advanceThreats(s, barbarians.settlements, ctx, garrisonLosses)
  );

  const next = patchState(state, {
    settlements: updateHarassment(applyGarrisonLosses(withThreats, garrisonLosses), ctx),
    banditCamps: ctx.camps,
    nextCampIn,
    resources: clampResources(ctx.resources),
    messages: ctx.messages,
    militaryStats: ctx.stats,
    nextBarbariansIn: barbarians.nextBarbariansIn,
    unpaidReported,
  });
  return runLegate(next, options.legateRaids ?? true);
}
