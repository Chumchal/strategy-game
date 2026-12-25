import type { Population } from "@/core/types/game";
import type { RawBuildingConfig, RawBuildingLevelConfig } from "@/config/buildings/types";

export type { SettlementBuildingRequirement } from "@/config/buildings/types";

export type BuildingCategory = "food" | "production" | "housing" | "public" | "military";

export type BuildingRequires = (string | string[])[];

export type WorkerRequirement = Population;

export type BuildingLevelConfig = RawBuildingLevelConfig;

// Konfigurace budovy doplněná o kategorii (viz config/buildings/index.ts)
export type BuildingConfigEntry = RawBuildingConfig & { category: BuildingCategory };
