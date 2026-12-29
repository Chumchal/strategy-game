import { EXPEDITIONS, MOBILIZATION, TRIUMPH } from "@/config/military";
import type {
  Army,
  CampMissionKind,
  Construction,
  ExpeditionId,
  GameState,
  Garrison,
  Legate,
  Settlement,
  UnitKey,
} from "@/core/types/game";
import { mapPopulation } from "@/core/utils/population";
import { addResources, subtractResources } from "@/core/utils/resources";
import { getRepairDuration } from "@/features/construction/utils/constructionUtils";
import { EMPTY_MILITARY_STATS, getMobilizationTarget } from "@/features/military/utils/armyUtils";
import {
  getMissionBlocker,
  getMissionDuration,
  getReachableCamps,
} from "@/features/military/utils/banditCampUtils";
import {
  clampDetachment,
  getAvailableForExpedition,
  getExpeditionBlocker,
  getExpeditionDuration,
  hasUnits,
} from "@/features/military/utils/expeditionUtils";
import {
  getGarrisonBlocker,
  getGarrisonTargets,
  getGarrisonTravelTime,
} from "@/features/military/utils/garrisonUtils";
import { getHomeLegate } from "@/features/military/utils/legateBonusUtils";
import { getTriumphMessage } from "@/features/military/utils/militaryMessages";
import { getRepairBlocker } from "@/features/military/utils/repairUtils";
import { getRepairCost, isThreatened } from "@/features/military/utils/threatUtils";
import { getTriumphBlocker } from "@/features/military/utils/triumphUtils";
import { appendMessage, findSettlement, mapSettlement, patchState } from "./stateHelpers";

/**
 * Zahájí opravu poškozené budovy. Oprava se zaplatí hned a jako stavba zabere místo ve frontě
 * výstavby; budova začne znovu fungovat až po jejím dokončení.
 * @param {GameState} state - Aktuální stav hry.
 * @param {string} settlementId - Sídlo s poškozenou budovou.
 * @param {string} buildingId - Poškozená budova.
 * @returns {GameState} - Nový stav, nebo tentýž, pokud opravu nelze zahájit.
 */
export function repairBuilding(
  state: GameState,
  settlementId: string,
  buildingId: string
): GameState {
  const settlement = findSettlement(state, settlementId);
  const building = settlement?.buildings.find((b) => b.id === buildingId);
  if (!settlement || !building?.damaged) return state;
  if (getRepairBlocker(state, settlement, building)) return state;

  const construction: Construction = {
    id: crypto.randomUUID(),
    settlementId,
    buildingKey: building.buildingKey,
    buildingInstanceId: buildingId,
    type: "repair",
    startedAt: new Date().toISOString(),
    duration: getRepairDuration(building.buildingKey, building.level),
  };
  return patchState(state, {
    resources: subtractResources(
      state.resources,
      getRepairCost(building.buildingKey, building.level)
    ),
    constructions: [...state.constructions, construction],
  });
}

// Legát v čele oddílu; když v sídle nepůsobí, zůstává, jak je
function sendLegate(settlement: Settlement, slot: Legate["leading"]): Legate | undefined {
  const legate = getHomeLegate(settlement);
  return legate ? { ...legate, leading: slot } : settlement.military.legate;
}

/**
 * Vyšle oddíl ze sídla na výpravu. Počty jednotek se omezí na ty, které jsou doma ve službě.
 * @param {GameState} state - Aktuální stav hry.
 * @param {string} settlementId - Sídlo, ze kterého oddíl vychází.
 * @param {ExpeditionId} id - Druh výpravy.
 * @param {Partial<Army>} requested - Požadované počty jednotek.
 * @param {boolean} led - Oddíl povede legát, pokud v sídle působí.
 * @returns {GameState} - Nový stav, nebo tentýž, pokud výpravu nelze vyslat.
 */
export function startExpedition(
  state: GameState,
  settlementId: string,
  id: ExpeditionId,
  requested: Partial<Army>,
  led = false
): GameState {
  const settlement = findSettlement(state, settlementId);
  if (!settlement || getExpeditionBlocker(settlement, id)) return state;
  const units = clampDetachment(requested, getAvailableForExpedition(settlement));
  if (!hasUnits(units)) return state;

  const duration = getExpeditionDuration(settlement, id, units);
  return patchState(state, {
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({
      ...s,
      military: {
        ...s.military,
        expedition: { id, units, duration, secondsLeft: duration },
        legate: led ? sendLegate(s, "expedition") : s.military.legate,
        expeditionCooldowns: { ...s.military.expeditionCooldowns, [id]: EXPEDITIONS[id].cooldown },
      },
    })),
  });
}

/**
 * Vyšle oddíl ze sídla k táboru banditů (útok, průzkum jezdci) nebo na průzkum okolí.
 * Útočit a zkoumat lze jen odhalené tábory v dosahu sídla.
 * @param {GameState} state - Aktuální stav hry.
 * @param {string} settlementId - Sídlo, ze kterého oddíl vychází.
 * @param {CampMissionKind} kind - Druh akce.
 * @param {Partial<Army>} requested - Požadované počty jednotek.
 * @param {string} campId - Cílový tábor; u průzkumu okolí se vynechá.
 * @param {boolean} led - Útok povede legát, pokud v sídle působí; průzkumy nevede.
 * @returns {GameState} - Nový stav, nebo tentýž, pokud akci nelze vyslat.
 */
export function startCampMission(
  state: GameState,
  settlementId: string,
  kind: CampMissionKind,
  requested: Partial<Army>,
  campId?: string,
  led = false
): GameState {
  const settlement = findSettlement(state, settlementId);
  if (!settlement || !state.map) return state;
  const units = clampDetachment(requested, getAvailableForExpedition(settlement));
  if (getMissionBlocker(settlement, kind, units)) return state;
  const camp =
    kind === "survey"
      ? undefined
      : getReachableCamps(settlement, state.map, state.banditCamps).find((c) => c.id === campId);
  if (kind !== "survey" && !camp) return state;

  const duration = getMissionDuration(settlement, state.map, kind, units, camp?.position);
  return patchState(state, {
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({
      ...s,
      military: {
        ...s.military,
        legate: led && kind === "raid" ? sendLegate(s, "mission") : s.military.legate,
        mission: {
          kind,
          campId: camp?.id,
          target: camp?.position,
          units,
          duration,
          secondsLeft: duration,
        },
      },
    })),
  });
}

// Podíl jednotek doma, které hlídkují v okolí (0–1)
export function setPatrolShare(state: GameState, settlementId: string, share: number): GameState {
  const patrolShare = Math.max(0, Math.min(1, share));
  const settlement = findSettlement(state, settlementId);
  if (!settlement || settlement.military.patrolShare === patrolShare) return state;
  return patchState(state, {
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({
      ...s,
      military: { ...s.military, patrolShare },
    })),
  });
}

/**
 * Zvolí úroveň mobilizace plebejců. Skutečný podíl se k ní blíží postupně ve vojenské smyčce;
 * zvýšit ji lze jen na nabízenou úroveň v sídle, kterému hrozí útoky, propouštět lze vždy.
 * @param {GameState} state - Stav hry.
 * @param {string} settlementId - Id sídla.
 * @param {number} share - Zvolený podíl plebejců (jedna z MOBILIZATION.levels).
 * @returns {GameState} - Nový stav, nebo tentýž objekt, když volbu nelze provést.
 */
export function setMobilization(state: GameState, settlementId: string, share: number): GameState {
  const settlement = findSettlement(state, settlementId);
  if (!settlement || !MOBILIZATION.levels.includes(share)) return state;
  if (share > 0 && !isThreatened(settlement)) return state;
  if (getMobilizationTarget(settlement) === share) return state;
  return patchState(state, {
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({
      ...s,
      military: { ...s.military, mobilizationTarget: share },
    })),
  });
}

// Pozastaví nebo obnoví nábor jednoho druhu jednotek v sídle
export function toggleRecruitPaused(
  state: GameState,
  settlementId: string,
  unit: UnitKey
): GameState {
  if (!findSettlement(state, settlementId)) return state;
  return patchState(state, {
    settlements: mapSettlement(state.settlements, settlementId, (s) => {
      const paused = s.military.recruitPaused ?? {};
      return {
        ...s,
        military: { ...s.military, recruitPaused: { ...paused, [unit]: !paused[unit] } },
      };
    }),
  });
}

/**
 * Pošle posádku do jiného sídla. Jednotky dál patří domovskému sídlu (platí jejich žold),
 * ale po příchodu brání hostitele.
 * @param {GameState} state - Aktuální stav hry.
 * @param {string} settlementId - Domovské sídlo posádky.
 * @param {string} hostId - Sídlo, které má posádka bránit.
 * @param {Partial<Army>} requested - Požadované počty jednotek.
 * @returns {GameState} - Nový stav, nebo tentýž, pokud posádku nelze vyslat.
 */
export function sendGarrison(
  state: GameState,
  settlementId: string,
  hostId: string,
  requested: Partial<Army>
): GameState {
  const settlement = findSettlement(state, settlementId);
  const host = findSettlement(state, hostId);
  if (!settlement || !host) return state;
  if (getGarrisonBlocker(settlement, state.settlements)) return state;
  if (!getGarrisonTargets(settlement, state.settlements).some((s) => s.id === hostId)) {
    return state;
  }
  const units = clampDetachment(requested, getAvailableForExpedition(settlement));
  if (!hasUnits(units)) return state;

  const travelLeft = getGarrisonTravelTime(settlement, host, state.map);
  return patchState(state, {
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({
      ...s,
      military: {
        ...s.military,
        garrisons: [
          ...s.military.garrisons,
          {
            id: crypto.randomUUID(),
            hostId,
            units,
            travelLeft,
            travelTotal: travelLeft,
            returning: false,
          },
        ],
      },
    })),
  });
}

/**
 * Pošle posily k posádce, která už stojí v jiném sídle nebo tam míří. Posily cestují samostatně
 * a po příchodu se k posádce připojí; do limitu posádek se nepočítají.
 * @param {GameState} state - Aktuální stav hry.
 * @param {string} settlementId - Domovské sídlo posádky.
 * @param {string} garrisonId - Posádka, ke které se posily připojí.
 * @param {Partial<Army>} requested - Požadované počty jednotek.
 * @returns {GameState} - Nový stav, nebo tentýž, pokud posily nelze vyslat.
 */
export function reinforceGarrison(
  state: GameState,
  settlementId: string,
  garrisonId: string,
  requested: Partial<Army>
): GameState {
  const settlement = findSettlement(state, settlementId);
  const garrison = settlement?.military.garrisons.find((g) => g.id === garrisonId);
  const host = garrison && findSettlement(state, garrison.hostId);
  if (!settlement || !garrison || !host || garrison.returning || garrison.reinforces) return state;
  const units = clampDetachment(requested, getAvailableForExpedition(settlement));
  if (!hasUnits(units)) return state;

  const travelLeft = getGarrisonTravelTime(settlement, host, state.map);
  const reinforcement = {
    id: crypto.randomUUID(),
    hostId: host.id,
    units,
    travelLeft,
    travelTotal: travelLeft,
    returning: false,
    reinforces: garrisonId,
  };
  return patchState(state, {
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({
      ...s,
      military: { ...s.military, garrisons: [...s.military.garrisons, reinforcement] },
    })),
  });
}

// Obrátí posádku k domovu; na cestě se vrací z místa, kam došla, cesta postavená mezitím ji neurychlí
function turnBack(garrison: Garrison, fullTravel: number): Garrison {
  const travelTotal = garrison.travelLeft > 0 ? (garrison.travelTotal ?? fullTravel) : fullTravel;
  const travelLeft = Math.max(0, travelTotal - garrison.travelLeft);
  return { ...garrison, travelLeft, travelTotal, returning: true, reinforces: undefined };
}

// Odvolá posádku domů i s posilami, které k ní míří
export function recallGarrison(
  state: GameState,
  settlementId: string,
  garrisonId: string
): GameState {
  const settlement = findSettlement(state, settlementId);
  const garrison = settlement?.military.garrisons.find((g) => g.id === garrisonId);
  const host = garrison && findSettlement(state, garrison.hostId);
  if (!settlement || !garrison || garrison.returning) return state;

  const fullTravel = host ? getGarrisonTravelTime(settlement, host, state.map) : 0;
  return patchState(state, {
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({
      ...s,
      military: {
        ...s.military,
        garrisons: s.military.garrisons.map((g) =>
          g.id === garrisonId || g.reinforces === garrisonId ? turnBack(g, fullTravel) : g
        ),
      },
    })),
  });
}

/**
 * Oslaví triumf v sídle s triumfálním obloukem: stojí body slávy a suroviny, přinese vliv
 * a na čas zvedne spokojenost všech tříd.
 * @param {GameState} state - Aktuální stav hry.
 * @param {string} settlementId - Sídlo, ve kterém se triumf slaví.
 * @returns {GameState} - Nový stav, nebo tentýž, pokud triumf nelze slavit.
 */
export function celebrateTriumph(state: GameState, settlementId: string): GameState {
  const settlement = findSettlement(state, settlementId);
  if (!settlement || getTriumphBlocker(state, settlement)) return state;
  const stats = { ...EMPTY_MILITARY_STATS, ...state.militaryStats };

  return patchState(state, {
    resources: addResources(subtractResources(state.resources, TRIUMPH.cost), TRIUMPH.reward),
    militaryStats: {
      ...stats,
      gloria: stats.gloria - TRIUMPH.gloriaCost,
      triumphs: stats.triumphs + 1,
    },
    messages: appendMessage(state.messages, getTriumphMessage(settlement)),
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({
      ...s,
      satisfaction: mapPopulation((cls) =>
        Math.min(100, s.satisfaction[cls] + TRIUMPH.satisfactionBonus)
      ),
      military: {
        ...s.military,
        triumphSeconds: TRIUMPH.duration,
        triumphCooldown: TRIUMPH.cooldown,
      },
    })),
  });
}
