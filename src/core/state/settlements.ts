import gameDefaults from "@/config/gameDefaults.json";
import settlementAgeReq from "@/config/settlementAgeRequirements.json";
import { lowerAge, nextAge } from "@/core/types/game";
import type {
  Age,
  GameState,
  HexCoord,
  MessageConfig,
  Population,
  Settlement,
} from "@/core/types/game";
import { subtractResources } from "@/core/utils/resources";
import { getPlacementBlocker } from "@/features/map/utils/placementUtils";
import { getTerritoryRadius } from "@/features/map/utils/territoryUtils";
import { createMilitaryState } from "@/features/military/utils/armyUtils";
import {
  checkSettlementAgeRequirements,
  getFoundingRequirements,
  isSettlementAdvanceAllowed,
} from "@/features/age/utils/settlementAgeUtils";
import {
  appendMessage,
  createSatisfactionState,
  findSettlement,
  mapSettlement,
  patchState,
} from "./stateHelpers";

interface NewSettlement {
  name: string;
  age: Age;
  parentId: string | null;
  population: Population;
  foundedAt: string;
}

export function createSettlement({ population, ...rest }: NewSettlement): Settlement {
  return {
    id: crypto.randomUUID(),
    ...rest,
    population: { ...population },
    productionMultipliers: { ...gameDefaults.productionMultipliers },
    buildings: [],
    ...createSatisfactionState(),
    military: createMilitaryState(),
  };
}

// Kontroluje jen věk rodiče a počet podsídel; podmínky založení ověřuje UI
export function canFoundSettlement(state: GameState, parentId: string): boolean {
  const parent = findSettlement(state, parentId);
  if (!parent || parent.age === "Osada") return false;
  const childCount = state.settlements.filter((s) => s.parentId === parentId).length;
  return childCount < gameDefaults.maxSubSettlements;
}

export function foundSettlement(
  state: GameState,
  parentId: string,
  name: string,
  position: HexCoord
): GameState {
  const { map } = state;
  const parent = findSettlement(state, parentId);
  const age = parent && lowerAge(parent.age);
  if (!map || !age || !canFoundSettlement(state, parentId)) return state;
  const radius = getTerritoryRadius(state.age);
  if (getPlacementBlocker(map, state.settlements, radius, position, undefined, state.banditCamps)) {
    return state;
  }

  const settlement = createSettlement({
    name,
    age,
    parentId,
    population: gameDefaults.newSettlementPopulation,
    foundedAt: new Date().toISOString(),
  });
  return patchState(state, {
    resources: subtractResources(state.resources, getFoundingRequirements(age)?.resources ?? {}),
    settlements: [...state.settlements, settlement],
    map: { ...map, positions: { ...map.positions, [settlement.id]: position } },
  });
}

export function renameSettlement(state: GameState, settlementId: string, name: string): GameState {
  const trimmed = name.trim();
  if (!trimmed) return state;
  return patchState(state, {
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({ ...s, name: trimmed })),
  });
}

// Věk, do kterého může sídlo právě teď postoupit, jinak null
function getAvailableSettlementAge(state: GameState, settlementId: string): Age | null {
  const settlement = findSettlement(state, settlementId);
  const target = settlement && nextAge(settlement.age);
  if (!settlement || !target) return null;
  if (!isSettlementAdvanceAllowed(settlement, state.age, state.settlements)) return null;
  return checkSettlementAgeRequirements(target, settlement, state.resources).met ? target : null;
}

export function canUpgradeSettlementAge(state: GameState, settlementId: string): boolean {
  return getAvailableSettlementAge(state, settlementId) !== null;
}

export function upgradeSettlementAge(state: GameState, settlementId: string): GameState {
  const target = getAvailableSettlementAge(state, settlementId);
  if (!target) return state;
  const config = (settlementAgeReq as Record<string, { message?: MessageConfig }>)[target];
  return patchState(state, {
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({ ...s, age: target })),
    messages: appendMessage(state.messages, config?.message),
  });
}
