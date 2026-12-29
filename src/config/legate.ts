import type { LegateActivity, LegateSpecialtyId, ResourceAmounts } from "@/core/types/game";

export const LEGATE = {
  // Budova, která legáta jmenuje; počítá se nejvyšší funkční v říši
  buildingKey: "kurie",
  hireCost: { zlato: 60 } as ResourceAmounts,
  // Plat za herní minutu
  salary: { zlato: 5 } as ResourceAmounts,
  // Z kolika kandidátů se při najímání vybírá
  candidates: 3,
  // Úroveň budovy, od které činnost řídí
  activityLevels: { patrol: 1, mobilize: 2, raid: 3 } as Record<LegateActivity, number>,
  // O kolik rychlejší je mobilizace a propouštění v sídle, kde působí
  mobilizationSpeed: 0.25,
  // Body za vítězství; velké platí za barbary a doupě vůdce banditů
  points: { normal: 1, major: 2 },
  // Výpravy, které se do zkušenosti nepočítají
  noExperience: ["hunt"] as string[],
};

export const LEGATE_DEFEAT = {
  // Herní sekundy léčení a jejich násobič s funkčním lazaretem v sídle
  injurySeconds: 600,
  hospitalKey: "valetudinarium",
  hospitalMultiplier: 0.5,
  // Podíl bodů zkušenosti, o který přijde
  pointsLost: 0.25,
  // Pod tímto poměrem sil může padnout, a s jakou pravděpodobností
  deathRatio: 0.5,
  deathChance: 0.25,
};

export const LEGATE_ORDERS = {
  // Krok, po kterém hledá nejlepší podíl hlídek
  patrolStep: 0.1,
  // Mobilizuje tolik, aby obrana byla aspoň tento násobek útoku
  mobilizeRatio: 1.1,
  // Na tábor bere nejvýš tuto část vojska doma a jen s touto převahou nad horním odhadem
  raidMaxShare: 0.7,
  raidRatio: 1.5,
};

// Hodnosti podle bodů za vítězství; bonus = podíl síly obrany nebo vedeného oddílu navíc
export const LEGATE_RANKS = [
  { from: 0, label: "Legát", bonus: 0.1 },
  { from: 3, label: "Zkušený legát", bonus: 0.15 },
  { from: 8, label: "Vítězný legát", bonus: 0.2 },
  { from: 15, label: "Legát Augustův", bonus: 0.25 },
];

export interface LegateSpecialtyConfig {
  label: string;
  description: string;
  // Přičte se k bonusu hodnosti při obraně sídla a při vedení oddílu
  defense?: number;
  attack?: number;
  // Rychlejší mobilizace místo výchozí a rychlejší nábor
  mobilizationSpeed?: number;
  recruitSpeed?: number;
  // Násobič poklesu produkce při mobilizaci
  mobilizationPenalty?: number;
  // Snížení ztrát v boji
  lossReduction?: number;
}

export const LEGATE_SPECIALTIES: Record<LegateSpecialtyId, LegateSpecialtyConfig> = {
  defender: {
    label: "Obránce",
    description: "Mistr opevnění. Obrana jeho sídla je o dalších 10 % silnější.",
    defense: 0.1,
  },
  conqueror: {
    label: "Dobyvatel",
    description: "Nejlépe mu je v čele legie. Oddíl, který vede, je o dalších 15 % silnější.",
    attack: 0.15,
  },
  organizer: {
    label: "Organizátor",
    description:
      "Mobilizace i nábor běží o 50 % rychleji a mobilizace snižuje produkci o čtvrtinu méně.",
    mobilizationSpeed: 0.5,
    recruitSpeed: 0.5,
    mobilizationPenalty: 0.75,
  },
  guardian: {
    label: "Ochránce vojáků",
    description: "Neplýtvá životy. Ztráty v boji jsou o 15 procentních bodů nižší.",
    lossReduction: 0.15,
  },
};

export const LEGATE_NAMES = [
  "Gnaeus Agricola",
  "Titus Labienus",
  "Marcus Agrippa",
  "Gaius Suetonius",
  "Quintus Cerialis",
  "Publius Quinctilius",
  "Lucius Verginius",
  "Aulus Plautius",
  "Sextus Frontinus",
  "Decimus Corbulo",
];
