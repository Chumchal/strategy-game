import type { GameState, ResourceAmounts, ResourceKey } from "@/core/types/game";
import { applyResourceDelta } from "./gameState";
import { patchState } from "./stateHelpers";

// Jednorázový nákup nebo prodej na tržišti; rozdíl surovin podle kurzu počítá UI
export function trade(state: GameState, delta: ResourceAmounts): GameState {
  return { ...applyResourceDelta(state, delta), tradesDone: (state.tradesDone ?? 0) + 1 };
}

// Kladná hodnota znamená nákup, záporná prodej suroviny za sekundu
export function setTradeAgreement(
  state: GameState,
  resource: ResourceKey,
  ratePerSecond: number
): GameState {
  return patchState(state, {
    tradeAgreements: { ...state.tradeAgreements, [resource]: ratePerSecond },
  });
}

export function addDebt(state: GameState, amount: number): GameState {
  if (amount <= 0) return state;
  return patchState(state, { debt: (state.debt ?? 0) + amount });
}

export function repayDebt(state: GameState, goldAmount: number): GameState {
  const { debt = 0, resources } = state;
  const repayment = Math.min(goldAmount, resources.zlato, debt);
  if (debt <= 0 || repayment <= 0) return state;
  return patchState(state, {
    resources: { ...resources, zlato: resources.zlato - repayment },
    debt: debt - repayment,
  });
}
