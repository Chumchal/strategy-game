import type { ResourceKey } from "@/core/types/game";
import type { BuildingCategory } from "@/features/buildings/utils/buildingUtils";

export const RESOURCE_LABELS: Record<ResourceKey, string> = {
  jidlo: "Jídlo",
  drevo: "Dřevo",
  kamen: "Kámen",
  zelezo: "Železo",
  stribro: "Stříbro",
  zlato: "Zlato",
  vliv: "Vliv",
};

export const CATEGORY_LABELS: Record<BuildingCategory, string> = {
  food: "Jídlo",
  production: "Výroba",
  housing: "Bydlení",
  public: "Veřejné",
};
