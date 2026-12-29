import { LEGATE, LEGATE_DEFEAT } from "@/config/legate";
import type { GameState, Legate, LegateOrders, Settlement } from "@/core/types/game";
import { subtractResources } from "@/core/utils/resources";
import { getMobilizationTarget, isBuildingActive } from "@/features/military/utils/armyUtils";
import { getHomeLegate, getLegateRank } from "@/features/military/utils/legateBonusUtils";
import {
  chooseMobilization,
  choosePatrolShare,
  chooseRaid,
  findLegate,
  getLegateAssignBlocker,
  getLegateCandidates,
  getLegateHireBlocker,
  getLegatePosition,
  getLegateTravelTime,
  isManagedByLegate,
} from "@/features/military/utils/legateUtils";
import {
  getLegateDeathMessage,
  getLegateInjuryMessage,
  getLegatePromotionMessage,
} from "@/features/military/utils/militaryMessages";
import { startCampMission } from "./militaryActions";
import type { TickContext } from "./militaryContext";
import { appendMessage, findSettlement, mapSettlement, patchState } from "./stateHelpers";

function setLegate(settlement: Settlement, legate: Legate | undefined): Settlement {
  return { ...settlement, military: { ...settlement.military, legate } };
}

function patchLegate(state: GameState, patch: Partial<Legate>): GameState {
  const location = findLegate(state.settlements);
  if (!location) return state;
  return patchState(state, {
    settlements: mapSettlement(state.settlements, location.settlement.id, (s) =>
      setLegate(s, { ...location.legate, ...patch })
    ),
  });
}

// Najme jednoho z nabízených kandidátů; nastoupí rovnou ve zvoleném sídle
export function hireLegate(
  state: GameState,
  settlementId: string,
  candidateIndex: number
): GameState {
  const candidate = getLegateCandidates(state)[candidateIndex];
  if (!candidate || !findSettlement(state, settlementId)) return state;
  if (getLegateHireBlocker(state)) return state;
  const legate: Legate = {
    ...candidate,
    victories: 0,
    secondsLeft: 0,
    injuredFor: 0,
    ready: true,
    orders: { patrol: true, mobilize: true, raid: false },
  };
  return patchState(state, {
    resources: subtractResources(state.resources, LEGATE.hireCost),
    settlements: mapSettlement(state.settlements, settlementId, (s) => setLegate(s, legate)),
    legatesHired: (state.legatesHired ?? 0) + 1,
  });
}

export function dismissLegate(state: GameState): GameState {
  const location = findLegate(state.settlements);
  if (!location) return state;
  return patchState(state, {
    settlements: mapSettlement(state.settlements, location.settlement.id, (s) =>
      setLegate(s, undefined)
    ),
  });
}

// Pošle legáta do jiného sídla; do příjezdu nepůsobí nikde
export function assignLegate(state: GameState, settlementId: string): GameState {
  const location = findLegate(state.settlements);
  if (!location || location.settlement.id === settlementId) return state;
  if (!findSettlement(state, settlementId) || getLegateAssignBlocker(state)) return state;
  const seconds = getLegateTravelTime(state, settlementId);
  const legate: Legate = {
    ...location.legate,
    secondsLeft: seconds,
    travelFrom: getLegatePosition(state) ?? undefined,
    travelTotal: seconds,
  };
  return patchState(state, {
    settlements: state.settlements.map((s) => {
      if (s.id === settlementId) return setLegate(s, legate);
      return s.id === location.settlement.id ? setLegate(s, undefined) : s;
    }),
  });
}

// Zapne nebo vypne činnosti, které legát řídí sám
export function setLegateOrders(state: GameState, orders: Partial<LegateOrders>): GameState {
  const location = findLegate(state.settlements);
  return location
    ? patchLegate(state, { orders: { ...location.legate.orders, ...orders } })
    : state;
}

// ---- Vojenská smyčka ----

// Posune čas legáta: cestu, léčení, návrat s oddílem a to, zda ho má kdo platit
export function advanceLegate(settlement: Settlement, ctx: TickContext): Settlement {
  const { legate, ...military } = settlement.military;
  if (!legate) return settlement;
  const isBack = legate.leading !== undefined && !military[legate.leading];
  return setLegate(settlement, {
    ...legate,
    ready: ctx.legateReady,
    secondsLeft: Math.max(0, legate.secondsLeft - ctx.gameSpeed),
    injuredFor: Math.max(0, legate.injuredFor - ctx.gameSpeed),
    leading: isBack ? undefined : legate.leading,
  });
}

export interface LegateBattle {
  won: boolean;
  // Poměr vlastní síly k síle nepřítele
  ratio: number;
  // Body za vítězství
  points: number;
}

/**
 * Promítne výsledek boje, u kterého legát byl: vítězství přinese body a případně povýšení, porážka
 * zranění a ztrátu zkušenosti, při drtivé porážce může padnout.
 * @param {Settlement} settlement - Sídlo legáta po boji.
 * @param {LegateBattle} battle - Výsledek boje.
 * @param {TickContext} ctx - Kontext smyčky; přidají se do něj zprávy.
 * @returns {Settlement} - Sídlo se změněným legátem, nebo bez něj.
 */
export function applyLegateBattle(
  settlement: Settlement,
  { won, ratio, points }: LegateBattle,
  ctx: TickContext
): Settlement {
  const { legate } = settlement.military;
  if (!legate) return settlement;
  if (won) {
    const promoted = { ...legate, victories: legate.victories + points };
    const rank = getLegateRank(promoted);
    if (rank !== getLegateRank(legate)) {
      ctx.messages = appendMessage(ctx.messages, getLegatePromotionMessage(promoted, rank));
    }
    return setLegate(settlement, promoted);
  }

  // Svolané plebejce už nemá kdo propustit
  const isMobilizing = legate.orders.mobilize && getHomeLegate(settlement) !== null;
  const relieved: Settlement =
    isMobilizing && ctx.legateMobilizes
      ? { ...settlement, military: { ...settlement.military, mobilizationTarget: 0 } }
      : settlement;

  if (ratio < LEGATE_DEFEAT.deathRatio && ctx.rng() < LEGATE_DEFEAT.deathChance) {
    ctx.messages = appendMessage(ctx.messages, getLegateDeathMessage(settlement, legate));
    return setLegate(relieved, undefined);
  }
  const hasHospital = settlement.buildings.some(
    (b) => b.buildingKey === LEGATE_DEFEAT.hospitalKey && isBuildingActive(b)
  );
  const injuredFor =
    LEGATE_DEFEAT.injurySeconds * (hasHospital ? LEGATE_DEFEAT.hospitalMultiplier : 1);
  ctx.messages = appendMessage(
    ctx.messages,
    getLegateInjuryMessage(settlement, legate, injuredFor, hasHospital)
  );
  return setLegate(relieved, {
    ...legate,
    injuredFor,
    victories: Math.floor(legate.victories * (1 - LEGATE_DEFEAT.pointsLost)),
  });
}

/**
 * Nechá legáta řídit povolené činnosti v sídle, kde působí: hlídky, mobilizaci a tažení na tábory.
 * @param {GameState} state - Stav po vojenské smyčce.
 * @param {boolean} canRaid - Smí sám vyrazit na tábor; na stránce miniher ne.
 * @returns {GameState} - Nový stav, nebo tentýž objekt, pokud nic nezměnil.
 */
export function runLegate(state: GameState, canRaid: boolean): GameState {
  const { settlements } = state;
  const settlement = findLegate(settlements)?.settlement;
  if (!settlement || !getHomeLegate(settlement)) return state;
  const { military } = settlement;

  const patrolShare = isManagedByLegate(settlement, settlements, "patrol")
    ? choosePatrolShare(settlement, settlements)
    : military.patrolShare;
  const target = isManagedByLegate(settlement, settlements, "mobilize")
    ? chooseMobilization(settlement, settlements)
    : getMobilizationTarget(settlement);
  const isChanged =
    patrolShare !== military.patrolShare || target !== getMobilizationTarget(settlement);
  const next = isChanged
    ? patchState(state, {
        settlements: mapSettlement(settlements, settlement.id, (s) => ({
          ...s,
          military: { ...s.military, patrolShare, mobilizationTarget: target },
        })),
      })
    : state;

  if (!canRaid || !isManagedByLegate(settlement, settlements, "raid")) return next;
  const raid = chooseRaid(next, settlement);
  return raid ? startCampMission(next, settlement.id, "raid", raid.units, raid.campId, true) : next;
}
