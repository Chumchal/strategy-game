import buildingsConfig from "@/config/buildings/index";
import type { Age, ResourceKey } from "@/core/types/game";
import type { BuildingCategory, BuildingConfigEntry } from "@/features/buildings/utils/buildingUtils";
import type { TechTreeNode, ActiveCategoryFilter } from "../types";

const config = buildingsConfig as Record<string, BuildingConfigEntry>;

export function getAllNodes(): TechTreeNode[] {
  return Object.entries(config).map(([key, cfg]) => ({ key, config: cfg }));
}

export function getBuildingsByAge(filter: ActiveCategoryFilter = "all"): Record<Age, TechTreeNode[]> {
  const result: Record<Age, TechTreeNode[]> = {
    Osada: [],
    Vesnice: [],
    Město: [],
    Provincie: [],
    Říše: [],
  };
  for (const node of getAllNodes()) {
    if (filter !== "all" && node.config.category !== filter) continue;
    result[node.config.minAge].push(node);
  }
  return result;
}

export function getBuildingNameMap(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const [key, cfg] of Object.entries(config)) {
    map[key] = cfg.name;
  }
  return map;
}

// Převede requires pole na čitelné popisky; OR skupiny spojené " / "
export function resolveRequiresLabel(
  requires: (string | string[])[] | undefined,
  nameMap: Record<string, string>
): string[] {
  if (!requires || requires.length === 0) return [];
  return requires.map((item) =>
    Array.isArray(item)
      ? item.map((k) => nameMap[k] ?? k).join(" / ")
      : (nameMap[item] ?? item)
  );
}

// Vrátí maximální bonus pro každou surovinu přes všechny úrovně
export function getMaxBonusByResource(
  node: TechTreeNode
): Partial<Record<ResourceKey, number>> {
  const result: Partial<Record<ResourceKey, number>> = {};
  for (const level of node.config.levels) {
    for (const resource of node.config.affects) {
      const bonus = level.multiplierBonus;
      const value = typeof bonus === "number" ? bonus : (bonus[resource] ?? 0);
      if (value > (result[resource] ?? 0)) result[resource] = value;
    }
  }
  return result;
}

// Naformátuje bonus jedné úrovně do čitelného řetězce
export function formatLevelBonus(
  bonus: number | Partial<Record<ResourceKey, number>>,
  affects: ResourceKey[]
): string {
  if (typeof bonus === "number") {
    if (bonus === 0) return "—";
    return affects.map((r) => `+${bonus}`).join(", ");
  }
  const parts = affects
    .map((r) => {
      const v = bonus[r] ?? 0;
      return v > 0 ? `+${v}` : null;
    })
    .filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "—";
}

// Naformátuje bonus jedné úrovně s názvy surovin
export function formatLevelBonusWithLabels(
  bonus: number | Partial<Record<ResourceKey, number>>,
  affects: ResourceKey[],
  labels: Record<ResourceKey, string>
): string {
  if (typeof bonus === "number") {
    if (bonus === 0) return "—";
    return affects.map((r) => `${labels[r]} +${bonus}`).join(", ");
  }
  const parts = affects
    .map((r) => {
      const v = bonus[r] ?? 0;
      return v > 0 ? `${labels[r]} +${v}` : null;
    })
    .filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "—";
}

// Naformátuje cenu budovy jako čitelný řetězec
export function formatCost(
  cost: Partial<Record<ResourceKey, number>>,
  labels: Record<ResourceKey, string>
): string {
  const parts = Object.entries(cost)
    .filter(([, v]) => (v ?? 0) > 0)
    .map(([k, v]) => `${v} ${labels[k as ResourceKey]}`);
  return parts.length > 0 ? parts.join(", ") : "—";
}

// Vrátí seznam kategorií, které jsou v daném filtru zastoupeny
export function getCategoriesInFilter(filter: ActiveCategoryFilter): BuildingCategory[] {
  if (filter !== "all") return [filter];
  return ["food", "production", "housing", "public"];
}

// Vrátí množinu klíčů budov, na nichž vybraná budova přímo nebo tranzitivně závisí (včetně sebe)
export function getRequiredKeys(key: string): Set<string> {
  const result = new Set<string>();
  function collect(k: string) {
    if (result.has(k)) return;
    result.add(k);
    const cfg = config[k];
    if (!cfg) return;
    for (const item of (cfg.requires ?? [])) {
      if (Array.isArray(item)) { for (const opt of item) collect(opt); }
      else collect(item);
    }
    for (const req of (cfg.settlementRequires ?? [])) collect(req.buildingKey);
  }
  collect(key);
  return result;
}
