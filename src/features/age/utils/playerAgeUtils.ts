import type { PlayerAge, GameState, Population, Age, ResourceKey } from "@/core/types/game";
import { nextAge } from "@/core/types/game";
import playerAgeRequirements from "@/config/playerAgeRequirements.json";
import type { PlayerAgeRequirementConditions, PlayerConditionDetail } from "../types";
import { getBuildingConfig } from "@/features/buildings/utils/buildingUtils";

export function checkPlayerAgeRequirements(
  targetAge: PlayerAge,
  gameState: GameState
): { met: boolean; details: PlayerConditionDetail[] } {
  const req = (playerAgeRequirements as Record<string, PlayerAgeRequirementConditions>)[targetAge] ?? null;
  if (!req) return { met: false, details: [] };

  const details: PlayerConditionDetail[] = [];

  // Resources
  if (req.resources) {
    for (const [key, required] of Object.entries(req.resources) as [ResourceKey, number][]) {
      const current = gameState.resources[key] ?? 0;
      details.push({ label: `Surovina: ${key}`, current, required, met: current >= required });
    }
  }

  // Total population across all settlements
  if (req.totalPopulation) {
    const total: Population = { otroci: 0, plebejci: 0, patricijove: 0 };
    for (const s of gameState.settlements) {
      total.otroci += s.population.otroci;
      total.plebejci += s.population.plebejci;
      total.patricijove += s.population.patricijove;
    }
    const popReq = req.totalPopulation;
    if (popReq.otroci !== undefined) {
      details.push({ label: "Celkem otroci", current: total.otroci, required: popReq.otroci, met: total.otroci >= popReq.otroci });
    }
    if (popReq.plebejci !== undefined) {
      details.push({ label: "Celkem plebejci", current: total.plebejci, required: popReq.plebejci, met: total.plebejci >= popReq.plebejci });
    }
    if (popReq.patricijove !== undefined) {
      details.push({ label: "Celkem patriciové", current: total.patricijove, required: popReq.patricijove, met: total.patricijove >= popReq.patricijove });
    }
  }

  // Počet sídel daného věku
  if (req.settlements) {
    for (const [age, required] of Object.entries(req.settlements) as [Age, number][]) {
      const current = gameState.settlements.filter((s) => s.age === age).length;
      details.push({ label: `Sídla věku ${age}`, current, required, met: current >= required });
    }
  }

  // Buildings across all settlements
  if (req.buildings) {
    const allBuildings = gameState.settlements.flatMap((s) => s.buildings);
    for (const [key, { count, minLevel = 1 }] of Object.entries(req.buildings)) {
      const name = getBuildingConfig(key)?.name ?? key;
      const current = allBuildings.filter((b) => b.buildingKey === key && b.level >= minLevel).length;
      const label = minLevel > 1 ? `${name} (úr. ${minLevel}+)` : name;
      details.push({ label, current, required: count, met: current >= count });
    }
  }

  const met = details.every((d) => d.met);
  return { met, details };
}

export { nextAge };
