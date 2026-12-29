import { CITY_FOCUS } from "@/config/cityFocus";
import { STEWARD } from "@/config/steward";
import { RESOURCE_KEYS } from "@/core/types/game";
import type {
  CityFocusId,
  GameState,
  ResourceAmounts,
  ResourceKey,
  Resources,
  Settlement,
  Steward,
} from "@/core/types/game";
import { addResources, getResourceEntries, subtractResources } from "@/core/utils/resources";
import { getBuildDiscounts } from "@/features/townHall/utils/buildModifierUtils";
import { getStewardPlan } from "@/features/townHall/utils/stewardPlanUtils";
import {
  getCityFocusBlocker,
  getHireBlocker,
  getStewardCandidates,
  getStewardFunds,
  getStewardTrait,
  isAutoDrawing,
  isAutoDrawUnlocked,
} from "@/features/townHall/utils/townHallUtils";
import { buildBuilding, upgradeBuilding } from "./buildings";
import { appendMessage, findSettlement, mapSettlement, patchState } from "./stateHelpers";

const EMPTY_BUDGET = Object.fromEntries(RESOURCE_KEYS.map((key) => [key, 0])) as Resources;

// ---- Zaměření města ----

export function setCityFocus(
  state: GameState,
  settlementId: string,
  focusId: CityFocusId
): GameState {
  const settlement = findSettlement(state, settlementId);
  if (!settlement || getCityFocusBlocker(state, settlement, focusId)) return state;
  const cost = settlement.focus ? CITY_FOCUS.changeCost : {};
  return patchState(state, {
    resources: subtractResources(state.resources, cost),
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({
      ...s,
      focus: { id: focusId, secondsLeft: CITY_FOCUS.cooldown },
    })),
  });
}

// ---- Správci ----

function patchSteward(
  settlements: Settlement[],
  settlementId: string,
  patch: Partial<Steward>
): Settlement[] {
  return mapSettlement(settlements, settlementId, (s) =>
    s.steward ? { ...s, steward: { ...s.steward, ...patch } } : s
  );
}

// Najme do podsídla jednoho z nabízených kandidátů
export function hireSteward(
  state: GameState,
  settlementId: string,
  candidateIndex: number
): GameState {
  const settlement = findSettlement(state, settlementId);
  const candidate = getStewardCandidates(state, settlementId)[candidateIndex];
  if (!settlement || !candidate || getHireBlocker(state, settlement)) return state;
  const steward: Steward = {
    budget: EMPTY_BUDGET,
    upgrade: true,
    build: false,
    paused: false,
    hiredAt: new Date().toISOString(),
    ...candidate,
    experience: 0,
  };
  return patchState(state, {
    resources: subtractResources(state.resources, STEWARD.hireCost),
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({ ...s, steward })),
    stewardsHired: (state.stewardsHired ?? 0) + 1,
  });
}

// Propustí správce; neprostavěné suroviny se vrátí do pokladny
export function dismissSteward(state: GameState, settlementId: string): GameState {
  const steward = findSettlement(state, settlementId)?.steward;
  if (!steward) return state;
  return patchState(state, {
    resources: addResources(state.resources, steward.budget),
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({
      ...s,
      steward: undefined,
    })),
  });
}

export function setStewardOptions(
  state: GameState,
  settlementId: string,
  options: Partial<Pick<Steward, "upgrade" | "build" | "paused" | "autoDraw">>
): GameState {
  if (!findSettlement(state, settlementId)?.steward) return state;
  if (options.autoDraw && !isAutoDrawUnlocked(state.settlements)) return state;
  return patchState(state, {
    settlements: patchSteward(state.settlements, settlementId, options),
  });
}

// Nastaví, jaký podíl zásoby suroviny (0–1) smí správce nejvýš odčerpat na jednu stavbu
export function setStewardDrawShare(
  state: GameState,
  settlementId: string,
  key: ResourceKey,
  share: number
): GameState {
  const steward = findSettlement(state, settlementId)?.steward;
  if (!steward || !STEWARD.resources.includes(key)) return state;
  const drawShares = { ...steward.drawShares, [key]: Math.min(1, Math.max(0, share)) };
  return patchState(state, {
    settlements: patchSteward(state.settlements, settlementId, { drawShares }),
  });
}

/**
 * Převede suroviny mezi pokladnou a přídělem správce, nejvýš tolik, kolik jich na dané straně je.
 * @param {GameState} state - Aktuální stav hry.
 * @param {string} settlementId - Podsídlo se správcem.
 * @param {ResourceAmounts} amounts - Kladné množství se přidělí, záporné vrátí do pokladny.
 * @returns {GameState} - Nový stav, nebo tentýž objekt, pokud se nic nepřevedlo.
 */
export function allocateToSteward(
  state: GameState,
  settlementId: string,
  amounts: ResourceAmounts
): GameState {
  const steward = findSettlement(state, settlementId)?.steward;
  if (!steward) return state;
  const moved: ResourceAmounts = {};
  for (const [key, amount] of getResourceEntries(amounts)) {
    if (!STEWARD.resources.includes(key)) continue;
    const limited = Math.max(
      -steward.budget[key],
      Math.min(Math.floor(state.resources[key]), Math.trunc(amount))
    );
    if (limited !== 0) moved[key] = limited;
  }
  if (Object.keys(moved).length === 0) return state;
  return patchState(state, {
    resources: subtractResources(state.resources, moved),
    settlements: patchSteward(state.settlements, settlementId, {
      budget: addResources(steward.budget, moved),
      reported: false,
    }),
  });
}

// Zadá stavbu nebo vylepšení, které správce naplánoval, a zaplatí je z jeho přídělu, zbytek případně z pokladny
function runSteward(state: GameState, settlementId: string): GameState {
  const settlement = findSettlement(state, settlementId);
  const steward = settlement?.steward;
  if (!settlement || !steward) return state;

  const plan = getStewardPlan(state, settlement);
  if (plan.type === "wait") {
    // Při čerpání z pokladny se zásoby doplňují samy, čekání proto hráči nehlásí
    const isSilent = steward.reported || isAutoDrawing(steward, state.settlements);
    if (!plan.budgetSpent || isSilent) return state;
    return patchState(state, {
      settlements: patchSteward(state.settlements, settlementId, { reported: true }),
      messages: appendMessage(state.messages, {
        title: `Správce čeká na suroviny: ${settlement.name}`,
        text: `${plan.reason}. Další suroviny mu přidělíš v radnici.`,
        autoOpen: false,
      }),
    });
  }

  // Přechody staveb platí ze surovin stavu, proto se na chvíli nahradí prostředky správce
  const funds = getStewardFunds(state, steward);
  const funded = { ...state, resources: funds };
  const discounts = getBuildDiscounts(state, settlement, true);
  const result =
    plan.type === "build"
      ? buildBuilding(
          funded,
          settlementId,
          plan.buildingKey,
          plan.spot.cell,
          plan.spot.gridId,
          discounts
        )
      : upgradeBuilding(funded, settlementId, plan.buildingId, discounts);
  if (result === funded) return state;
  const drawn: ResourceAmounts = {};
  const budget = { ...steward.budget };
  for (const key of RESOURCE_KEYS) {
    const spent = funds[key] - result.resources[key];
    const fromBudget = Math.min(spent, steward.budget[key]);
    budget[key] -= fromBudget;
    drawn[key] = spent - fromBudget;
  }
  return {
    ...result,
    resources: subtractResources(state.resources, drawn),
    settlements: patchSteward(result.settlements, settlementId, {
      budget,
      experience: (steward.experience ?? 0) + (getStewardTrait(steward)?.experienceRate ?? 1),
      constructionId: result.constructions.at(-1)?.id,
    }),
  };
}

export function runStewards(state: GameState): GameState {
  return state.settlements
    .filter((s) => s.steward)
    .reduce((next, s) => runSteward(next, s.id), state);
}
