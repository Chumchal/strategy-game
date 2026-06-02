import type { ResourceKey, Population, Age } from "@/core/types/game";

// --- Věk hráče ---

export type PlayerConditionDetail = {
  label: string;
  current: number;
  required: number;
  met: boolean;
};

export type PlayerAgeRequirementConditions = {
  resources?: Partial<Record<ResourceKey, number>>;
  totalPopulation?: Partial<Population>;
  buildings?: Record<string, { count: number; minLevel?: number }>;
  settlements?: Partial<Record<Age, number>>;
};

// --- Věk sídla ---

export type SettlementConditionDetail = {
  label: string;
  current: number;
  required: number;
  met: boolean;
};

export type SettlementAgeRequirementConditions = {
  resources?: Partial<Record<ResourceKey, number>>;
  population?: Partial<Population>;
  buildings?: Record<string, { count: number; minLevel?: number }>;
};

export type FoundingRequirements = {
  resources?: Partial<Record<ResourceKey, number>>;
  population?: Partial<Population>;
  buildings?: Record<string, { count: number; minLevel?: number }>;
  subSettlements?: Partial<Record<Age, number>>;
};
