import { getBuildingName } from "@/features/buildings/utils/configUtils";
import type { StewardPlan } from "./stewardPlanUtils";

// Co správce právě dělá nebo proč čeká
export function describePlan(plan: StewardPlan): string {
  if (plan.type === "wait") return plan.reason;
  const name = getBuildingName(plan.buildingKey);
  return plan.type === "build"
    ? `Chystá se stavět: ${name}`
    : `Chystá: ${name} na úroveň ${plan.level}`;
}

// Zda správce stojí a bez zásahu hráče se nerozjede
export function needsAttention(plan: StewardPlan): boolean {
  return plan.type === "wait" && (plan.budgetSpent === true || plan.needsPlayer === true);
}
