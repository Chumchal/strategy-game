import type { Age, GameState, Settlement, Resources, Population, ResourceKey } from "@/core/types/game";
import { nextAge, AGE_ORDER } from "@/core/types/game";
import playerAgeRequirements from "@/config/playerAgeRequirements.json";
import settlementAgeRequirements from "@/config/settlementAgeRequirements.json";
import settlementFoundingRequirements from "@/config/settlementFoundingRequirements.json";
import buildingsConfig from "@/config/buildings/index";

export type FoundingRequirements = {
  resources?: Partial<Record<ResourceKey, number>>;
  population?: Partial<Population>;
  buildings?: Record<string, { count: number; minLevel?: number }>;
  subSettlements?: Partial<Record<Age, number>>;
};

export type AgeRequirementConditions = {
  resources?: Partial<Record<ResourceKey, number>>;
  totalPopulation?: Partial<Population>;
  population?: Partial<Population>;
  buildings?: Partial<Record<string, number>>;
  settlements?: Partial<Record<Age, number>>;
};

export type ConditionDetail = {
  label: string;
  current: number;
  required: number;
  met: boolean;
};

function getBuildingName(key: string): string {
  const cfg = (buildingsConfig as unknown as Record<string, { name: string }>)[key];
  return cfg?.name ?? key;
}

export function checkPlayerAgeRequirements(
  targetAge: Age,
  gameState: GameState
): { met: boolean; details: ConditionDetail[] } {
  const req = (playerAgeRequirements as Record<string, AgeRequirementConditions>)[targetAge] ?? null;
  if (!req) return { met: false, details: [] };

  const details: ConditionDetail[] = [];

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

  // Buildings in main settlement (parentId === null)
  if (req.buildings) {
    const mainSettlement = gameState.settlements.find((s) => s.parentId === null);
    for (const [key, required] of Object.entries(req.buildings) as [string, number][]) {
      const current = mainSettlement
        ? mainSettlement.buildings.filter((b) => b.buildingKey === key).length
        : 0;
      details.push({ label: `Budova: ${getBuildingName(key)}`, current, required, met: current >= required });
    }
  }

  const met = details.every((d) => d.met);
  return { met, details };
}

export function checkSettlementAgeRequirements(
  targetAge: Age,
  settlement: Settlement,
  globalResources: Resources
): { met: boolean; details: ConditionDetail[] } {
  const req = (settlementAgeRequirements as Record<string, AgeRequirementConditions>)[targetAge] ?? null;
  if (!req) return { met: false, details: [] };

  const details: ConditionDetail[] = [];

  // Global resources
  if (req.resources) {
    for (const [key, required] of Object.entries(req.resources) as [ResourceKey, number][]) {
      const current = globalResources[key] ?? 0;
      details.push({ label: `Surovina: ${key}`, current, required, met: current >= required });
    }
  }

  // Local population
  if (req.population) {
    const popReq = req.population;
    if (popReq.otroci !== undefined) {
      details.push({ label: "Otroci", current: settlement.population.otroci, required: popReq.otroci, met: settlement.population.otroci >= popReq.otroci });
    }
    if (popReq.plebejci !== undefined) {
      details.push({ label: "Plebejci", current: settlement.population.plebejci, required: popReq.plebejci, met: settlement.population.plebejci >= popReq.plebejci });
    }
    if (popReq.patricijove !== undefined) {
      details.push({ label: "Patriciové", current: settlement.population.patricijove, required: popReq.patricijove, met: settlement.population.patricijove >= popReq.patricijove });
    }
  }

  // Local buildings
  if (req.buildings) {
    for (const [key, required] of Object.entries(req.buildings) as [string, number][]) {
      const current = settlement.buildings.filter((b) => b.buildingKey === key).length;
      details.push({ label: `Budova: ${getBuildingName(key)}`, current, required, met: current >= required });
    }
  }

  const met = details.every((d) => d.met);
  return { met, details };
}

export function checkSettlementFoundingRequirements(
  childAge: Age,
  parentSettlement: Settlement,
  globalResources: Resources,
  allSettlements: Settlement[]
): { met: boolean; details: ConditionDetail[] } {
  const req = (settlementFoundingRequirements as Record<string, FoundingRequirements>)[childAge] ?? null;
  if (!req) return { met: true, details: [] };

  const details: ConditionDetail[] = [];

  if (req.resources) {
    for (const [key, required] of Object.entries(req.resources) as [ResourceKey, number][]) {
      const current = globalResources[key] ?? 0;
      details.push({ label: `Surovina: ${key}`, current, required, met: current >= required });
    }
  }

  if (req.population) {
    const popReq = req.population;
    if (popReq.otroci !== undefined) {
      details.push({ label: "Otroci", current: parentSettlement.population.otroci, required: popReq.otroci, met: parentSettlement.population.otroci >= popReq.otroci });
    }
    if (popReq.plebejci !== undefined) {
      details.push({ label: "Plebejci", current: parentSettlement.population.plebejci, required: popReq.plebejci, met: parentSettlement.population.plebejci >= popReq.plebejci });
    }
    if (popReq.patricijove !== undefined) {
      details.push({ label: "Patriciové", current: parentSettlement.population.patricijove, required: popReq.patricijove, met: parentSettlement.population.patricijove >= popReq.patricijove });
    }
  }

  if (req.buildings) {
    for (const [key, { count, minLevel = 1 }] of Object.entries(req.buildings)) {
      const cfg = (buildingsConfig as unknown as Record<string, { name: string }>)[key];
      const name = cfg?.name ?? key;
      const qualifying = parentSettlement.buildings.filter((b) => b.buildingKey === key && b.level >= minLevel).length;
      const label = minLevel > 1 ? `${name} (úr. ${minLevel}+)` : name;
      details.push({ label, current: qualifying, required: count, met: qualifying >= count });
    }
  }

  if (req.subSettlements) {
    for (const [age, required] of Object.entries(req.subSettlements) as [Age, number][]) {
      const current = allSettlements.filter(
        (s) =>
          s.parentId === parentSettlement.id &&
          AGE_ORDER.indexOf(s.age) >= AGE_ORDER.indexOf(age)
      ).length;
      details.push({ label: `Podsídla věku ${age}+`, current, required, met: current >= required });
    }
  }

  const met = details.every((d) => d.met);
  return { met, details };
}

export { nextAge };
