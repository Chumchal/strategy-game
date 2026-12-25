import type { Age, PlayerAge, PopulationClass, Resources, Settlement } from "@/core/types/game";
import { AGE_ORDER, PLAYER_AGE_TO_AGE } from "@/core/types/game";
import settlementAgeRequirements from "@/config/settlementAgeRequirements.json";
import settlementFoundingRequirements from "@/config/settlementFoundingRequirements.json";
import type {
  ConditionDetail,
  ConditionResult,
  FoundingRequirements,
  SettlementAgeRequirementConditions,
} from "../types";
import {
  getAgeCountConditions,
  getBuildingConditions,
  getPopulationConditions,
  getResourceConditions,
  getViciConditions,
  toConditionResult,
} from "./conditionUtils";

const POPULATION_LABELS: Record<PopulationClass, string> = {
  otroci: "Otroci",
  plebejci: "Plebejci",
  patricijove: "Patriciové",
};

// Suroviny jsou globální, populace, budovy a vici se počítají jen v daném sídle
function getSettlementConditions(
  req: SettlementAgeRequirementConditions,
  settlement: Settlement,
  resources: Resources
): ConditionDetail[] {
  return [
    ...getResourceConditions(req.resources, resources),
    ...getPopulationConditions(req.population, settlement.population, POPULATION_LABELS),
    ...getBuildingConditions(req.buildings, settlement.buildings),
    ...getViciConditions(req.vici, [settlement], "Vici sídla"),
  ];
}

export function checkSettlementAgeRequirements(
  targetAge: Age,
  settlement: Settlement,
  globalResources: Resources
): ConditionResult {
  const req = (settlementAgeRequirements as Record<string, SettlementAgeRequirementConditions>)[
    targetAge
  ];
  if (!req) return { met: false, details: [] };
  return toConditionResult(getSettlementConditions(req, settlement, globalResources));
}

export function getFoundingRequirements(childAge: Age): FoundingRequirements | null {
  return (settlementFoundingRequirements as Record<string, FoundingRequirements>)[childAge] ?? null;
}

export function checkSettlementFoundingRequirements(
  childAge: Age,
  parentSettlement: Settlement,
  globalResources: Resources,
  allSettlements: Settlement[]
): ConditionResult {
  const req = getFoundingRequirements(childAge);
  if (!req) return { met: true, details: [] };

  const subSettlements = allSettlements.filter((s) => s.parentId === parentSettlement.id);
  return toConditionResult([
    ...getSettlementConditions(req, parentSettlement, globalResources),
    ...getAgeCountConditions(
      req.subSettlements,
      (age) => `Podsídla věku ${age}+`,
      (age) =>
        subSettlements.filter((s) => AGE_ORDER.indexOf(s.age) >= AGE_ORDER.indexOf(age)).length
    ),
  ]);
}

/**
 * Zjistí, zda nadřazená autorita umožňuje sídlu postoupit do dalšího věku.
 * @param {Settlement} settlement - Posuzované sídlo.
 * @param {PlayerAge} playerAge - Hodnost hráče; rozhoduje u hlavního sídla, které nemá rodiče.
 * @param {Settlement[]} settlements - Všechna sídla; u podsídla musí být rodič alespoň o dva věky výš.
 * @returns {boolean} - True, pokud postupu nebrání hodnost hráče ani věk rodiče.
 */
export function isSettlementAdvanceAllowed(
  settlement: Settlement,
  playerAge: PlayerAge,
  settlements: Settlement[]
): boolean {
  const ageIdx = AGE_ORDER.indexOf(settlement.age);
  if (settlement.parentId === null) {
    return AGE_ORDER.indexOf(PLAYER_AGE_TO_AGE[playerAge]) > ageIdx;
  }
  const parent = settlements.find((s) => s.id === settlement.parentId);
  return parent !== undefined && AGE_ORDER.indexOf(parent.age) >= ageIdx + 2;
}
