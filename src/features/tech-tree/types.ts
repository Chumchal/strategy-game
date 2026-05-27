import type { BuildingCategory, BuildingConfigEntry } from "@/features/buildings/utils/buildingUtils";

export type TechTreeNode = {
  key: string;
  config: BuildingConfigEntry;
};

export type ActiveCategoryFilter = BuildingCategory | "all";
