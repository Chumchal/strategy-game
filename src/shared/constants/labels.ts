import type { PopulationClass, ResourceKey } from "@/core/types/game";
import type { BuildingCategory } from "@/features/buildings/types";

export const RESOURCE_LABELS: Record<ResourceKey, string> = {
  jidlo: "Jídlo",
  drevo: "Dřevo",
  kamen: "Kámen",
  zelezo: "Železo",
  stribro: "Stříbro",
  zlato: "Zlato",
  vliv: "Vliv",
};

export const POPULATION_LABELS: Record<PopulationClass, string> = {
  otroci: "Otroci",
  plebejci: "Plebejci",
  patricijove: "Patricijové",
};

export const CATEGORY_LABELS: Record<BuildingCategory, string> = {
  food: "Jídlo",
  production: "Výroba",
  housing: "Bydlení",
  public: "Veřejné",
  military: "Vojenství",
};
