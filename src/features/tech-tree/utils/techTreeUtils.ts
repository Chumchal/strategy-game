import buildingsConfig from "@/config/buildings/index";
import type { Age, ResourceAmounts, ResourceKey } from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { getBuildingConfig, getBuildingName } from "@/features/buildings/utils/buildingUtils";
import type {
  BuildingConfigEntry,
  BuildingRequires,
} from "@/features/buildings/utils/buildingUtils";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import type { ActiveCategoryFilter, TechTreeNode } from "../types";

export function getAllNodes(): TechTreeNode[] {
  return Object.entries(buildingsConfig as Record<string, BuildingConfigEntry>).map(
    ([key, config]) => ({ key, config })
  );
}

export function getBuildingsByAge(
  filter: ActiveCategoryFilter = "all"
): Record<Age, TechTreeNode[]> {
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

// Převede requires pole na čitelné popisky; OR skupiny spojené " / "
export function resolveRequiresLabel(requires: BuildingRequires = []): string[] {
  return requires.map((item) =>
    Array.isArray(item) ? item.map(getBuildingName).join(" / ") : getBuildingName(item)
  );
}

// Vrátí maximální bonus pro každou surovinu přes všechny úrovně
export function getMaxBonusByResource(node: TechTreeNode): ResourceAmounts {
  const result: ResourceAmounts = {};
  for (const level of node.config.levels) {
    for (const resource of node.config.affects) {
      const bonus = level.multiplierBonus;
      const value = typeof bonus === "number" ? bonus : (bonus[resource] ?? 0);
      if (value > (result[resource] ?? 0)) result[resource] = value;
    }
  }
  return result;
}

// Naformátuje bonus jedné úrovně s názvy surovin
export function formatLevelBonus(bonus: number | ResourceAmounts, affects: ResourceKey[]): string {
  const parts = affects
    .map((key) => ({ key, value: typeof bonus === "number" ? bonus : (bonus[key] ?? 0) }))
    .filter(({ value }) => value > 0)
    .map(({ key, value }) => `${RESOURCE_LABELS[key]} +${value}`);
  return parts.length > 0 ? parts.join(", ") : "—";
}

// Naformátuje cenu budovy jako čitelný řetězec
export function formatCost(cost: ResourceAmounts): string {
  const parts = getResourceEntries(cost)
    .filter(([, amount]) => amount > 0)
    .map(([key, amount]) => `${amount} ${RESOURCE_LABELS[key]}`);
  return parts.length > 0 ? parts.join(", ") : "—";
}

// Vrátí množinu klíčů budov, na nichž vybraná budova přímo nebo tranzitivně závisí (včetně sebe)
export function getRequiredKeys(key: string): Set<string> {
  const result = new Set<string>();
  function collect(current: string) {
    if (result.has(current)) return;
    result.add(current);
    const config = getBuildingConfig(current);
    if (!config) return;
    (config.requires ?? []).flat().forEach(collect);
    (config.settlementRequires ?? []).forEach((req) => collect(req.buildingKey));
  }
  collect(key);
  return result;
}
