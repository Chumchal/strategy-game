import type { Construction, GameState, Settlement, SettlementBuilding } from "@/core/types/game";
import { canAfford } from "@/features/buildings/utils/requirementUtils";
import {
  getInstanceConstruction,
  getMaxConcurrentSlots,
  getSettlementConstructions,
} from "@/features/construction/utils/constructionUtils";
import { getRepairCost } from "./threatUtils";

// Probíhající oprava budovy, jinak undefined
export function getRepairConstruction(
  constructions: Construction[],
  buildingId: string
): Construction | undefined {
  const construction = getInstanceConstruction(constructions, buildingId);
  return construction?.type === "repair" ? construction : undefined;
}

/**
 * Zjistí, proč teď nelze zahájit opravu budovy.
 * @param {GameState} state - Aktuální stav hry.
 * @param {Settlement} settlement - Sídlo s budovou.
 * @param {SettlementBuilding} building - Poškozená budova.
 * @returns {string | null} - Důvod, nebo null, pokud opravu lze zahájit.
 */
export function getRepairBlocker(
  state: GameState,
  settlement: Settlement,
  building: SettlementBuilding
): string | null {
  const constructions = getSettlementConstructions(state.constructions, settlement.id);
  const running = getInstanceConstruction(constructions, building.id);
  if (running?.type === "repair") return "Oprava právě probíhá";
  if (running) return "Budova se právě vylepšuje";
  if (constructions.length >= getMaxConcurrentSlots(settlement.age)) {
    return "Všechna místa ve frontě výstavby jsou obsazená";
  }
  if (!canAfford(state.resources, getRepairCost(building.buildingKey, building.level))) {
    return "Nedostatek surovin";
  }
  return null;
}
