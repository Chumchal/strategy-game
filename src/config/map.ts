import type { PlayerAge, ResourceAmounts } from "@/core/types/game";

export type TerrainKey = "plain" | "forest" | "hills" | "mountains" | "water";

export interface TerrainConfig {
  label: string;
  // Zda na poli může stát sídlo
  buildable: boolean;
  // Násobič doby cestování přes pole bez cesty
  travelCost: number;
  // Násobič ceny a doby stavby cesty; null = cesta tudy nevede
  roadCost: number | null;
  color: string;
}

export const TERRAINS: Record<TerrainKey, TerrainConfig> = {
  plain: { label: "Rovina", buildable: true, travelCost: 1, roadCost: 1, color: "#dcc791" },
  forest: { label: "Les", buildable: true, travelCost: 1.4, roadCost: 1.3, color: "#b3b67c" },
  hills: { label: "Kopce", buildable: true, travelCost: 1.6, roadCost: 1.6, color: "#cda86c" },
  mountains: {
    label: "Hory",
    buildable: false,
    travelCost: 2.5,
    roadCost: 2.5,
    color: "#a89986",
  },
  water: { label: "Voda", buildable: false, travelCost: 3, roadCost: null, color: "#93b3b4" },
};

// Generátor terénu: hodnoty šumu 0–1, od kterých (nebo do kterých) terén platí
export const TERRAIN_NOISE = {
  // Velikost souvislých oblastí v polích
  scale: 3.2,
  waterBelow: 0.24,
  hillsAbove: 0.62,
  mountainsAbove: 0.74,
  forestAbove: 0.55,
  // Pole do této vzdálenosti od středu jsou vždy rovina
  plainRadius: 1,
};

export const TERRITORY = {
  // Vzdálenost hranice říše od středu mapy podle hodnosti hráče
  radiusByRank: { Tribun: 2, Prétor: 4, Konzul: 6, Prokonzul: 9, Imperátor: 12 } as Record<
    PlayerAge,
    number
  >,
  // Prstence cizího území vykreslené za hranicí
  foreignRings: 3,
  // Nejmenší vzdálenost mezi sídly
  minSettlementDistance: 2,
  // Vzdálenost od rodiče, od které se hledá navržené místo nového sídla
  suggestedParentDistance: 3,
};

export type NeighborKind = "barbarian" | "province";

export interface NeighborConfig {
  name: string;
  kind: NeighborKind;
  description: string;
}

// Území za hranicí po směru hodinových ručiček od severu, každé zabírá stejnou výseč
export const NEIGHBORS: NeighborConfig[] = [
  {
    name: "Germania",
    kind: "barbarian",
    description: "Hluboké lesy germánských kmenů. Odtud přicházejí nájezdy na pohraničí.",
  },
  {
    name: "Dacia",
    kind: "barbarian",
    description: "Země bojovných Dáků bohatá na zlato. Její vládci Řím neuznávají.",
  },
  {
    name: "Graecia",
    kind: "province",
    description: "Provincie filozofů a obchodníků. Klidný soused na jihovýchodě.",
  },
  {
    name: "Africa",
    kind: "province",
    description: "Obilnice říše za jižní hranicí. Žádné nebezpečí odtud nehrozí.",
  },
  {
    name: "Hispania",
    kind: "province",
    description: "Provincie stříbrných dolů a olivových hájů.",
  },
  {
    name: "Gallia",
    kind: "province",
    description: "Dobytá a pořímštěná země na západě.",
  },
];

export const TRAVEL = {
  // Herní sekundy cesty přes jedno pole roviny bez cesty
  secondsPerHex: 20,
  minSeconds: 10,
  maxSeconds: 600,
};

export interface RoadLevelConfig {
  label: string;
  latin: string;
  minRank: PlayerAge;
  // Cena a sekundy reálného času za jedno pole roviny
  costPerHex: ResourceAmounts;
  secondsPerHex: number;
  // Násobič doby cestování; nahrazuje násobič terénu
  travelCost: number;
}

// Úrovně cest mezi sídly; index 0 = úroveň 1
export const ROAD_LEVELS: RoadLevelConfig[] = [
  {
    label: "Polní cesta",
    latin: "via terrena",
    minRank: "Prétor",
    costPerHex: { drevo: 400, kamen: 200 },
    secondsPerHex: 3,
    travelCost: 0.7,
  },
  {
    label: "Štěrková cesta",
    latin: "via glareata",
    minRank: "Konzul",
    costPerHex: { kamen: 1000, drevo: 400, zelezo: 150 },
    secondsPerHex: 4,
    travelCost: 0.5,
  },
  {
    label: "Dlážděná cesta",
    latin: "via strata",
    minRank: "Prokonzul",
    costPerHex: { kamen: 1500, drevo: 600, zelezo: 300 },
    secondsPerHex: 6,
    travelCost: 0.35,
  },
];

// Kolik cest lze stavět naráz podle hodnosti hráče
export const MAX_ROAD_CONSTRUCTIONS: Record<PlayerAge, number> = {
  Tribun: 1,
  Prétor: 1,
  Konzul: 2,
  Prokonzul: 2,
  Imperátor: 3,
};

export const MAP_THREATS = {
  // Kolikrát častěji si barbaři vyberou sídlo přímo u své hranice
  borderWeight: 4,
  // Od této vzdálenosti k barbarské hranici už poloha nehraje roli
  borderRange: 6,
  // Vzdálenost místa, odkud na mapě vyrážejí bandité
  banditDistance: 3,
};

export const LIMES = {
  buildingKey: "limes",
  // Podíl barbarské hranice, který val pokryje, podle úrovně budovy
  coverageByLevel: [0.4, 0.7, 1],
};
