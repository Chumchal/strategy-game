import gameDefaults from "@/config/gameDefaults.json";
import { BATTLE } from "@/config/military";
import { getBuildingConfig } from "@/features/buildings/utils/buildingUtils";
import type { Age, Construction } from "@/core/types/game";

export function getConstructionDuration(
  buildingKey: string,
  type: "build" | "upgrade",
  targetLevel: number
): number {
  const config = getBuildingConfig(buildingKey);
  const multiplier = config?.buildTimeMultiplier ?? 1;
  if (type === "build") {
    return gameDefaults.constructionTime.build * multiplier;
  }
  const idx = targetLevel - 2;
  const base =
    gameDefaults.constructionTime.upgrade[idx] ??
    gameDefaults.constructionTime.upgrade.at(-1) ??
    200;
  return base * multiplier;
}

// Doba opravy poškozené budovy: část doby, za kterou se staví její aktuální úroveň
export function getRepairDuration(buildingKey: string, level: number): number {
  const type = level > 1 ? "upgrade" : "build";
  return getConstructionDuration(buildingKey, type, level) * BATTLE.repairTimeRatio;
}

export function getMaxConcurrentSlots(age: Age): number {
  return (gameDefaults.maxConcurrentConstructions as Record<string, number>)[age] ?? 1;
}

// Probíhající vylepšení nebo oprava konkrétní postavené budovy
export function getInstanceConstruction(
  constructions: Construction[],
  buildingInstanceId: string
): Construction | undefined {
  return constructions.find(
    (c) => c.type !== "build" && c.buildingInstanceId === buildingInstanceId
  );
}

export function getSettlementConstructions(
  constructions: Construction[],
  settlementId: string
): Construction[] {
  return constructions.filter((c) => c.settlementId === settlementId);
}

export function getConstructionProgress(c: Construction): number {
  const elapsed = (Date.now() - new Date(c.startedAt).getTime()) / 1000;
  return Math.min(elapsed / c.duration, 1);
}

export function getConstructionRemaining(c: Construction): number {
  const elapsed = (Date.now() - new Date(c.startedAt).getTime()) / 1000;
  return Math.max(Math.ceil(c.duration - elapsed), 0);
}

export function isConstructionDone(c: Construction): boolean {
  return getConstructionProgress(c) >= 1;
}
