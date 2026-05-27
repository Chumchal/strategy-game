import type { ResourceKey, Age } from "@/core/types/game";

export type SettlementBuildingRequirement = {
  buildingKey: string;
  minCount?: number;
  minLevel?: number;
};

export type RawWorkerRequirement = {
  otroci: number;
  plebejci: number;
  patricijove: number;
};

export type RawBuildingLevelConfig = {
  level: number;
  multiplierBonus: number | Partial<Record<ResourceKey, number>>;
  cost: Partial<Record<ResourceKey, number>>;
  operatingCost?: Partial<Record<ResourceKey, number>>;
  populationBonus?: RawWorkerRequirement;
  requires?: (string | string[])[];
  settlementRequires?: SettlementBuildingRequirement[];
};

export type RawBuildingConfig = {
  name: string;
  description: string;
  maxPerSettlementByAge: Partial<Record<Age, number>>;
  affects: ResourceKey[];
  workers: RawWorkerRequirement;
  minAge: Age;
  maxLevelByAge: Partial<Record<Age, number>>;
  levels: RawBuildingLevelConfig[];
  requires?: (string | string[])[];
  settlementRequires?: SettlementBuildingRequirement[];
  operatingCost?: Partial<Record<ResourceKey, number>>;
  buildTimeMultiplier?: number;
  allowedGrids?: ("main" | "city")[];
};

export type RawBuildingMap = Record<string, RawBuildingConfig>;
