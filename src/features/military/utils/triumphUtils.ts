import { TRIUMPH } from "@/config/military";
import type { GameState, Settlement } from "@/core/types/game";
import { canAfford } from "@/features/buildings/utils/requirementUtils";
import { getBuildingName } from "@/features/buildings/utils/configUtils";
import { isBuildingActive } from "./armyUtils";

export function hasTriumphalArch(settlement: Settlement): boolean {
  return settlement.buildings.some(
    (b) => b.buildingKey === TRIUMPH.buildingKey && isBuildingActive(b)
  );
}

// Důvod, proč v sídle teď nelze slavit triumf, jinak null
export function getTriumphBlocker(state: GameState, settlement: Settlement): string | null {
  if (!hasTriumphalArch(settlement)) {
    return `Vyžaduje funkční budovu ${getBuildingName(TRIUMPH.buildingKey)}`;
  }
  if (settlement.military.triumphCooldown > 0) return "Lid si ještě pamatuje poslední triumf";
  if ((state.militaryStats?.gloria ?? 0) < TRIUMPH.gloriaCost) {
    return `Potřebuješ ${TRIUMPH.gloriaCost} bodů slávy`;
  }
  if (!canAfford(state.resources, TRIUMPH.cost)) return "Nedostatek surovin na oslavy";
  return null;
}

// Bonus spokojenosti během oslav triumfu
export function getTriumphSatisfactionBonus(settlement: Settlement): number {
  return settlement.military.triumphSeconds > 0 ? TRIUMPH.satisfactionBonus : 0;
}
