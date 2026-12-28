import type { ResourceKey, Age, PlayerAge, UnitKey } from "@/core/types/game";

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

// Vojenské účinky úrovně budovy; hodnoty jsou celkové pro danou úroveň, ne přírůstky
export type MilitaryLevelEffects = {
  // Kapacita jednotek
  garrison?: Partial<Record<UnitKey, number>>;
  // Bonus k obraně sídla (0.1 = +10 %); bonusy všech budov včetně opevnění se sčítají
  defenseBonus?: number;
  // Bonus k síle všech jednotek
  unitStrengthBonus?: number;
  // Herní sekundy varování navíc
  warningBonus?: number;
  // Body bezpečnosti navíc
  securityBonus?: number;
  // Snížení ztrát jednotek (0.25 = o 25 %)
  lossReduction?: number;
  // Zrychlení náboru (1 = dvakrát rychleji)
  recruitSpeedBonus?: number;
  // Bonus k obraně jen proti barbarům
  barbarianDefenseBonus?: number;
  // Zpomalení odpočtu barbarských nájezdů (0.5 = o polovinu delší přestávky)
  barbarianDelay?: number;
};

export type RawBuildingLevelConfig = {
  level: number;
  multiplierBonus: number | Partial<Record<ResourceKey, number>>;
  cost: Partial<Record<ResourceKey, number>>;
  operatingCost?: Partial<Record<ResourceKey, number>>;
  populationBonus?: RawWorkerRequirement;
  workers?: RawWorkerRequirement;
  requires?: (string | string[])[];
  settlementRequires?: SettlementBuildingRequirement[];
  minPlayerAge?: PlayerAge;
  military?: MilitaryLevelEffects;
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
  minPlayerAge?: PlayerAge;
  // Opevnění (palisáda, hradby): s ním střelci bojují při obraně lépe (wallMultiplier)
  isWall?: boolean;
};

export type RawBuildingMap = Record<string, RawBuildingConfig>;
