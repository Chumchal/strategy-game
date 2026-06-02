import type { Age, Settlement, Resources, Population, ResourceKey } from "@/core/types/game";
import { AGE_ORDER } from "@/core/types/game";
import settlementAgeRequirements from "@/config/settlementAgeRequirements.json";
import settlementFoundingRequirements from "@/config/settlementFoundingRequirements.json";
import type { SettlementAgeRequirementConditions, SettlementConditionDetail, FoundingRequirements } from "../types";
import { getBuildingConfig } from "@/features/buildings/utils/buildingUtils";

export function checkSettlementAgeRequirements(
  targetAge: Age,
  settlement: Settlement,
  globalResources: Resources
): { met: boolean; details: SettlementConditionDetail[] } {
  const req = (settlementAgeRequirements as Record<string, SettlementAgeRequirementConditions>)[targetAge] ?? null;
  if (!req) return { met: false, details: [] };

  const details: SettlementConditionDetail[] = [];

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
    for (const [key, { count, minLevel = 1 }] of Object.entries(req.buildings)) {
      const name = getBuildingConfig(key)?.name ?? key;
      const current = settlement.buildings.filter((b) => b.buildingKey === key && b.level >= minLevel).length;
      const label = minLevel > 1 ? `${name} (úr. ${minLevel}+)` : name;
      details.push({ label, current, required: count, met: current >= count });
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
): { met: boolean; details: SettlementConditionDetail[] } {
  const req = (settlementFoundingRequirements as Record<string, FoundingRequirements>)[childAge] ?? null;
  if (!req) return { met: true, details: [] };

  const details: SettlementConditionDetail[] = [];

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
      const name = getBuildingConfig(key)?.name ?? key;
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
