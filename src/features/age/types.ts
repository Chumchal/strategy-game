import type { Age, Population, ResourceAmounts } from "@/core/types/game";

// Vyhodnocení jedné podmínky postupu nebo založení sídla
export type ConditionDetail = {
  label: string;
  current: number;
  required: number;
  met: boolean;
};

export type ConditionResult = { met: boolean; details: ConditionDetail[] };

export type BuildingConditions = Record<string, { count: number; minLevel?: number }>;

// Nejmenší počet dokončených vici dané úrovně
export type ViciCondition = { count: number; minLevel?: number };

// Podmínky postupu hráče
export type PlayerAgeRequirementConditions = {
  resources?: ResourceAmounts;
  totalPopulation?: Partial<Population>;
  buildings?: BuildingConditions;
  vici?: ViciCondition;
  settlements?: Partial<Record<Age, number>>;
};

// Podmínky postupu sídla
export type SettlementAgeRequirementConditions = {
  resources?: ResourceAmounts;
  population?: Partial<Population>;
  buildings?: BuildingConditions;
  vici?: ViciCondition;
};

// Podmínky založení nového sídla
export type FoundingRequirements = SettlementAgeRequirementConditions & {
  subSettlements?: Partial<Record<Age, number>>;
};
