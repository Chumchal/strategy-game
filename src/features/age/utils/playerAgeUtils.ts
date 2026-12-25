import type { GameState, PlayerAge, PopulationClass } from "@/core/types/game";
import { sumPopulations } from "@/core/utils/population";
import playerAgeRequirements from "@/config/playerAgeRequirements.json";
import type { ConditionResult, PlayerAgeRequirementConditions } from "../types";
import {
  getAgeCountConditions,
  getBuildingConditions,
  getPopulationConditions,
  getResourceConditions,
  getViciConditions,
  toConditionResult,
} from "./conditionUtils";

const TOTAL_POPULATION_LABELS: Record<PopulationClass, string> = {
  otroci: "Celkem otroci",
  plebejci: "Celkem plebejci",
  patricijove: "Celkem patriciové",
};

// Podmínky se vyhodnocují souhrnně přes všechna sídla hráče
export function checkPlayerAgeRequirements(
  targetAge: PlayerAge,
  gameState: GameState
): ConditionResult {
  const req = (playerAgeRequirements as Record<string, PlayerAgeRequirementConditions>)[targetAge];
  if (!req) return { met: false, details: [] };

  const { settlements, resources } = gameState;
  return toConditionResult([
    ...getResourceConditions(req.resources, resources),
    ...getPopulationConditions(
      req.totalPopulation,
      sumPopulations(settlements.map((s) => s.population)),
      TOTAL_POPULATION_LABELS
    ),
    ...getAgeCountConditions(
      req.settlements,
      (age) => `Sídla věku ${age}`,
      (age) => settlements.filter((s) => s.age === age).length
    ),
    ...getBuildingConditions(
      req.buildings,
      settlements.flatMap((s) => s.buildings)
    ),
    ...getViciConditions(req.vici, settlements, "Vici všech sídel"),
  ]);
}
