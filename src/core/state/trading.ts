import type { GameState, ResourceKey } from "@/core/types/game";
import { patchState } from "./stateHelpers";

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
