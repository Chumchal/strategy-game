import type { TerrainKey } from "@/config/map";
import { AGE_ORDER } from "@/core/types/game";
import type { Age, ResourceAmounts, ResourceKey } from "@/core/types/game";

export interface VicusKindConfig {
  label: string;
  // Surovina, jejíž produkci v mateřském sídle zvyšuje
  resource: ResourceKey;
  description: string;
}

// Druh vicu určuje terén, na kterém stojí
export const VICUS_KINDS: Record<TerrainKey, VicusKindConfig> = {
  plain: {
    label: "Villa rustica",
    resource: "jidlo",
    description: "Venkovský statek s poli a dobytkem.",
  },
  forest: {
    label: "Dřevařský tábor",
    resource: "drevo",
    description: "Dřevorubci tu kácejí a svážejí kmeny do sídla.",
  },
  hills: {
    label: "Kamenolom",
    resource: "kamen",
    description: "Ve svahu se láme stavební kámen.",
  },
  mountains: {
    label: "Železný důl",
    resource: "zelezo",
    description: "Štoly v horách zásobují sídlo železnou rudou.",
  },
  water: {
    label: "Rybářská osada",
    resource: "jidlo",
    description: "Chatrče na břehu a lodě s čerstvým úlovkem.",
  },
};

export const VICUS = {
  // Největší vzdálenost od mateřského sídla v polích
  maxDistance: 2,
  // Podíl polí s bohatým nalezištěm a o kolik na nich vicus zvýší svůj bonus
  richShare: 0.12,
  richBonus: 0.1,
};

export interface VicusLimit {
  // Nejvyšší počet vici jednoho sídla
  count: number;
  maxLevel: number;
}

// Limity podle věku mateřského sídla
export const VICUS_LIMITS: Record<Age, VicusLimit> = {
  Osada: { count: 0, maxLevel: 0 },
  Vesnice: { count: 1, maxLevel: 1 },
  Město: { count: 2, maxLevel: 1 },
  Provincie: { count: 2, maxLevel: 2 },
  Říše: { count: 3, maxLevel: 3 },
};

// Nejnižší věk, ve kterém sídlo může založit vicus
export const VICUS_MIN_AGE = AGE_ORDER.find((age) => VICUS_LIMITS[age].count > 0) ?? "Říše";

export interface VicusLevelConfig {
  // Podíl produkce suroviny v sídle, který vicus přidá (0.2 = +20 %)
  bonus: number;
  cost: ResourceAmounts;
  // Sekundy reálného času
  duration: number;
}

// Úrovně vicu; index 0 = úroveň 1, tedy cena založení
export const VICUS_LEVELS: VicusLevelConfig[] = [
  { bonus: 0.2, cost: { drevo: 400, kamen: 200, zelezo: 50 }, duration: 10 },
  { bonus: 0.35, cost: { drevo: 1500, kamen: 1000, zelezo: 300 }, duration: 20 },
  { bonus: 0.5, cost: { drevo: 5000, kamen: 4000, zelezo: 1500 }, duration: 30 },
];
