import { LEGATE } from "@/config/legate";
import { CAMP_MISSIONS, CAMPS } from "@/config/military";
import type { Army, CampMission, GameState, Settlement } from "@/core/types/game";
import { addResources } from "@/core/utils/resources";
import { getTerritoryRadius } from "@/features/map/utils/territoryUtils";
import {
  EMPTY_ARMY,
  getDetachmentStrength,
  getMilitaryEffects,
  mapArmy,
} from "@/features/military/utils/armyUtils";
import {
  createCamp,
  getCampTarget,
  getHarassment,
  getNearestSettlement,
  getSurveyedCamps,
  growCamp,
  pickCampSite,
  removeOccupiedCamps,
  resolveCampRaid,
  weakenCamp,
} from "@/features/military/utils/banditCampUtils";
import {
  getCampFoundMessage,
  getCampRaidMessage,
  getMissingCampMessage,
  getReconMessage,
  getSurveyMessage,
} from "@/features/military/utils/militaryMessages";
import { getLeadingLegate } from "@/features/military/utils/legateBonusUtils";
import { applyLosses } from "@/features/military/utils/threatUtils";
import { applyLegateBattle } from "./legate";
import { replaceCamp } from "./militaryContext";
import type { TickContext } from "./militaryContext";
import { appendMessage } from "./stateHelpers";

function rollCampInterval(ctx: TickContext): number {
  const [min, max] = CAMPS.interval;
  return Math.round(min + (max - min) * ctx.rng());
}

/**
 * Tábory zabrané sídlem nebo vicem zaniknou, ostatní sílí. Když je v říši méně táborů, než určují
 * věky ohrožených sídel, běží odpočet a po něm vznikne nový tábor kdekoli na území.
 * @param {GameState} state - Stav hry na začátku smyčky.
 * @param {Settlement[]} settlements - Sídla po předchozích krocích smyčky.
 * @param {TickContext} ctx - Kontext smyčky; mění se v něm tábory a zprávy.
 * @returns {number | undefined} - Nový odpočet do vzniku tábora.
 */
export function advanceCamps(
  state: GameState,
  settlements: Settlement[],
  ctx: TickContext
): number | undefined {
  const { map } = ctx;
  if (!map) return state.nextCampIn;
  ctx.camps = removeOccupiedCamps(ctx.camps, map, settlements);
  if (!ctx.newThreats) return state.nextCampIn;
  // Tempo útoků v nastavení zrychluje nebo zpomaluje i růst a vznik táborů
  const step = ctx.gameSpeed * ctx.frequency;
  ctx.camps = ctx.camps.map((camp) => growCamp(camp, step));

  // Zničený tábor dá okolí oddech: další vznikne nejdřív po nejkratším intervalu
  const destroyed = (ctx.stats.campsDestroyed ?? 0) > (state.militaryStats?.campsDestroyed ?? 0);
  const current = state.nextCampIn ?? CAMPS.firstDelay;
  const countdown = destroyed ? Math.max(current, CAMPS.interval[0]) : current;

  if (ctx.camps.length >= getCampTarget(settlements)) {
    return destroyed ? countdown : state.nextCampIn;
  }
  const nextCampIn = countdown - step;
  if (nextCampIn > 0) return nextCampIn;

  const radius = getTerritoryRadius(state.age);
  const site = pickCampSite(map, settlements, ctx.camps, radius, ctx.rng);
  const settlement = site && getNearestSettlement(map, settlements, site);
  // Bez volného místa to zkusí znovu až po dalším intervalu
  if (!site || !settlement) return rollCampInterval(ctx);

  const camp = createCamp({ ...state, settlements }, settlement, site, ctx.camps, ctx.rng);
  ctx.camps = [...ctx.camps, camp];
  ctx.messages = appendMessage(ctx.messages, getCampFoundMessage(settlement, camp));
  return rollCampInterval(ctx);
}

/**
 * Vyhodnotí akci ve chvíli, kdy oddíl dorazí k cíli: útok na tábor, průzkum tábora jezdci, nebo
 * odhalení skrytých táborů v okolí. Zprávu, kořist a ztráty dostane hráč hned; oddíl se pak vrací
 * zmenšený o padlé.
 * @param {Settlement} settlement - Sídlo, jehož oddíl dorazil.
 * @param {CampMission} mission - Oddíl na místě.
 * @param {TickContext} ctx - Kontext smyčky; mění se v něm tábory, suroviny, statistiky a zprávy.
 * @returns {Settlement} - Sídlo s vyhodnoceným oddílem na zpáteční cestě.
 */
function resolveMission(
  settlement: Settlement,
  mission: CampMission,
  ctx: TickContext
): Settlement {
  const { military } = settlement;
  const withLosses = (losses: Army): Settlement => ({
    ...settlement,
    military: {
      ...military,
      army: applyLosses(military.army, losses),
      mission: { ...mission, resolved: true, units: applyLosses(mission.units, losses) },
    },
  });
  const camp = mission.campId ? ctx.camps.find((c) => c.id === mission.campId) : undefined;

  if (mission.kind === "survey") {
    const found = getSurveyedCamps(settlement, ctx.map, ctx.camps);
    for (const c of found) replaceCamp(ctx, c.id, { ...c, hidden: false });
    ctx.messages = appendMessage(ctx.messages, getSurveyMessage(settlement, found));
    return withLosses(EMPTY_ARMY);
  }
  if (!camp) {
    ctx.messages = appendMessage(ctx.messages, getMissingCampMessage(settlement));
    return withLosses(EMPTY_ARMY);
  }

  if (mission.kind === "recon") {
    const strength = getDetachmentStrength(mission.units, getMilitaryEffects(settlement));
    const lost =
      camp.strength > strength * CAMP_MISSIONS.reconRiskRatio &&
      ctx.rng() < 0.5 &&
      mission.units.jezdci > 0;
    replaceCamp(ctx, camp.id, {
      ...camp,
      hidden: false,
      scouted: { strength: camp.strength, at: new Date().toISOString() },
    });
    ctx.messages = appendMessage(ctx.messages, getReconMessage(settlement, camp, lost));
    return withLosses({ ...EMPTY_ARMY, jezdci: lost ? 1 : 0 });
  }

  const result = resolveCampRaid(settlement, mission, camp, ctx.rng);
  ctx.messages = appendMessage(ctx.messages, getCampRaidMessage(settlement, camp, result));
  if (result.success) {
    replaceCamp(ctx, camp.id, null);
    ctx.resources = addResources(ctx.resources, result.reward);
    ctx.stats = {
      ...ctx.stats,
      gloria: ctx.stats.gloria + result.gloria,
      campsDestroyed: (ctx.stats.campsDestroyed ?? 0) + 1,
      leadersDefeated: (ctx.stats.leadersDefeated ?? 0) + (camp.leader ? 1 : 0),
    };
  } else {
    replaceCamp(ctx, camp.id, weakenCamp(camp, result.strength));
  }
  const returning = withLosses(result.losses);
  if (!getLeadingLegate(settlement, "mission")) return returning;
  const points = camp.leader ? LEGATE.points.major : LEGATE.points.normal;
  const ratio = result.strength / result.campStrength;
  return applyLegateBattle(returning, { won: result.success, ratio, points }, ctx);
}

/**
 * Posune oddíl sídla u tábora nebo na průzkumu okolí. V polovině doby dorazí k cíli a akci hned
 * vyhodnotí, po návratu se jednotky vrátí do sídla.
 * @param {Settlement} settlement - Sídlo, jehož oddíl je venku.
 * @param {TickContext} ctx - Kontext smyčky; mění se v něm tábory, suroviny, statistiky a zprávy.
 * @returns {Settlement} - Sídlo s posunutým, vyhodnoceným nebo vráceným oddílem.
 */
export function advanceMission(settlement: Settlement, ctx: TickContext): Settlement {
  const { military } = settlement;
  const current = military.mission;
  if (!current) return settlement;
  const mission = {
    ...current,
    // Dezercí nebo demolicí mohl oddíl prořídnout
    units: mapArmy((unit) => Math.min(current.units[unit], military.army[unit])),
    secondsLeft: current.secondsLeft - ctx.gameSpeed,
  };
  let updated: Settlement = { ...settlement, military: { ...military, mission } };
  if (!mission.resolved && mission.secondsLeft <= mission.duration / 2) {
    updated = resolveMission(updated, mission, ctx);
  }
  if (mission.secondsLeft > 0) return updated;
  return { ...updated, military: { ...updated.military, mission: undefined } };
}

// Obtěžování každého sídla tábory v okolí, uložené pro výpočet bezpečnosti a vici
export function updateHarassment(settlements: Settlement[], ctx: TickContext): Settlement[] {
  const { map } = ctx;
  if (!map) return settlements;
  return settlements.map((s) => ({
    ...s,
    military: { ...s.military, harassment: getHarassment(s, map, ctx.camps) },
  }));
}
