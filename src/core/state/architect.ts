import { ARCHITECT } from "@/config/architect";
import type { Architect, CityPlan, GameState } from "@/core/types/game";
import { subtractResources } from "@/core/utils/resources";
import { canAfford } from "@/features/buildings/utils/requirementUtils";
import { getArchitectTemplate, getRebuildStep } from "@/features/townHall/utils/layoutUtils";
import type { RebuildStep } from "@/features/townHall/utils/layoutUtils";
import {
  getArchitectCandidates,
  getArchitectHireBlocker,
  getArchitectPosition,
  getArchitectStats,
  getArchitectTravelTime,
  isArchitectWorkingIn,
} from "@/features/townHall/utils/townHallUtils";
import { setGridPosition } from "./buildings";
import { appendMessage, findSettlement, patchState } from "./stateHelpers";

function patchArchitect(state: GameState, patch: Partial<Architect>): GameState {
  if (!state.architect) return state;
  return patchState(state, { architect: { ...state.architect, ...patch } });
}

// Najme jednoho z nabízených kandidátů a přidělí ho k sídlu
export function hireArchitect(
  state: GameState,
  settlementId: string,
  candidateIndex: number
): GameState {
  const candidate = getArchitectCandidates(state)[candidateIndex];
  if (!candidate || !findSettlement(state, settlementId)) return state;
  if (getArchitectHireBlocker(state)) return state;
  return patchState(state, {
    resources: subtractResources(state.resources, ARCHITECT.hireCost),
    architect: { ...candidate, settlementId, secondsLeft: 0, rebuild: false, nextMoveIn: 0 },
    architectsHired: (state.architectsHired ?? 0) + 1,
  });
}

export function dismissArchitect(state: GameState): GameState {
  return state.architect ? patchState(state, { architect: undefined }) : state;
}

// Pošle architekta do jiného sídla; přestavbu tam musí hráč znovu povolit
export function assignArchitect(state: GameState, settlementId: string): GameState {
  const { architect } = state;
  if (!architect || architect.settlementId === settlementId) return state;
  if (!findSettlement(state, settlementId)) return state;
  const seconds = getArchitectTravelTime(state, settlementId);
  return patchArchitect(state, {
    settlementId,
    secondsLeft: seconds,
    travelFrom: getArchitectPosition(state) ?? undefined,
    travelTotal: seconds,
    rebuild: false,
    rebuildReported: false,
  });
}

export function setArchitectRebuild(state: GameState, rebuild: boolean): GameState {
  return patchArchitect(state, { rebuild, rebuildReported: false });
}

// Zvolí vzor; undefined = sídlo s nejvyšší radnicí
export function setArchitectPlan(state: GameState, planId: string | undefined): GameState {
  if (planId && !state.cityPlans?.some(({ id }) => id === planId)) return state;
  return patchArchitect(state, { planId, rebuildReported: false });
}

// ---- Plány měst ----

export function saveCityPlan(state: GameState, settlementId: string, name: string): GameState {
  const settlement = findSettlement(state, settlementId);
  const plans = state.cityPlans ?? [];
  const planName = name.trim().slice(0, ARCHITECT.maxPlanNameLength);
  const buildings = (settlement?.buildings ?? [])
    .filter((b) => b.gridPosition !== undefined)
    .map(({ buildingKey, gridPosition, gridId = "main" }) => ({
      buildingKey,
      gridPosition,
      gridId,
    }));
  if (plans.length >= ARCHITECT.maxPlans || !planName || buildings.length === 0) return state;
  const plan: CityPlan = { id: crypto.randomUUID(), name: planName, buildings };
  return patchState(state, { cityPlans: [...plans, plan] });
}

export function deleteCityPlan(state: GameState, planId: string): GameState {
  if (!state.cityPlans?.some(({ id }) => id === planId)) return state;
  const next = patchState(state, { cityPlans: state.cityPlans.filter(({ id }) => id !== planId) });
  return next.architect?.planId === planId ? setArchitectPlan(next, undefined) : next;
}

// ---- Smyčka ----

function applyRebuildStep(
  state: GameState,
  settlementId: string,
  { buildingId, spot, displaced }: RebuildStep
): GameState {
  const moved = setGridPosition(state, settlementId, buildingId, spot.cell, spot.gridId);
  if (!displaced) return moved;
  const { cell, gridId } = displaced.spot;
  return setGridPosition(moved, settlementId, displaced.buildingId, cell, gridId);
}

/**
 * Posune architekta o jeden krok smyčky: cestuje, nebo podle vzoru přesune jednu budovu.
 * @param {GameState} state - Aktuální stav hry.
 * @param {number} gameSpeed - Rychlost hry; volá se jednou za sekundu.
 * @returns {GameState} - Nový stav, nebo tentýž objekt, pokud se nic nezměnilo.
 */
export function updateArchitect(state: GameState, gameSpeed: number): GameState {
  const { architect } = state;
  if (!architect) return state;
  if (architect.secondsLeft > 0) {
    return patchArchitect(state, { secondsLeft: Math.max(0, architect.secondsLeft - gameSpeed) });
  }
  if (!architect.rebuild || !isArchitectWorkingIn(state, architect.settlementId)) return state;
  if (architect.nextMoveIn > 0) {
    return patchArchitect(state, { nextMoveIn: Math.max(0, architect.nextMoveIn - gameSpeed) });
  }

  const settlement = findSettlement(state, architect.settlementId);
  const template = getArchitectTemplate(state);
  if (!settlement || !template) return state;
  const step = getRebuildStep(state, settlement, template);
  if (!step) {
    if (architect.rebuildReported) return state;
    return patchState(patchArchitect(state, { rebuildReported: true }), {
      messages: appendMessage(state.messages, {
        title: `Přestavba dokončena: ${settlement.name}`,
        text: `Architekt rozmístil budovy podle vzoru „${template.name}“. Když sídlo změníš, bude v přestavbě pokračovat.`,
        autoOpen: false,
      }),
    });
  }
  const { rebuildCost, rebuildSeconds } = getArchitectStats(architect.specialty);
  if (!canAfford(state.resources, rebuildCost)) return state;
  const paid = patchArchitect(
    { ...state, resources: subtractResources(state.resources, rebuildCost) },
    { nextMoveIn: rebuildSeconds }
  );
  return applyRebuildStep(paid, settlement.id, step);
}
