import type { Age, MessageConfig, PopulationClass } from "@/core/types/game";

export type NeedKey =
  | "jidlo"
  | "voda"
  | "bezpeci"
  | "vira"
  | "zbozi"
  | "hygiena"
  | "luxus"
  | "zabava";

// Potřeba obyvatel; capacityPerLevel = kolik lidí uspokojí jedna úroveň budovy
export interface NeedConfig {
  label: string;
  minAge: Age;
  weight: number;
  classes: PopulationClass[];
  capacityPerLevel: Record<string, number>;
}

const ALL_CLASSES: PopulationClass[] = ["otroci", "plebejci", "patricijove"];
const FREE_CLASSES: PopulationClass[] = ["plebejci", "patricijove"];

// Jídlo nemá kapacitu budov, řídí se zásobou a produkcí; bezpečí se řídí bezpečností sídla
export const NEEDS: Record<NeedKey, NeedConfig> = {
  jidlo: {
    label: "Jídlo",
    minAge: "Osada",
    weight: 3,
    classes: ALL_CLASSES,
    capacityPerLevel: {},
  },
  voda: {
    label: "Voda",
    minAge: "Osada",
    weight: 2,
    classes: ALL_CLASSES,
    capacityPerLevel: { studna: 60, fontana: 150, akvadukt: 200 },
  },
  bezpeci: {
    label: "Bezpečí",
    minAge: "Vesnice",
    weight: 1,
    classes: ALL_CLASSES,
    capacityPerLevel: {},
  },
  vira: {
    label: "Víra",
    minAge: "Vesnice",
    weight: 1,
    classes: ALL_CLASSES,
    capacityPerLevel: { oltar: 50, malychram: 80, chram: 200 },
  },
  zbozi: {
    label: "Zboží",
    minAge: "Město",
    weight: 1,
    classes: FREE_CLASSES,
    capacityPerLevel: { hrncir: 30, trznice: 40 },
  },
  hygiena: {
    label: "Hygiena",
    minAge: "Město",
    weight: 1,
    classes: FREE_CLASSES,
    capacityPerLevel: { lazne: 200 },
  },
  luxus: {
    label: "Luxus",
    minAge: "Město",
    weight: 1,
    classes: ["patricijove"],
    capacityPerLevel: { vinice: 10 },
  },
  zabava: {
    label: "Zábava",
    minAge: "Provincie",
    weight: 1,
    classes: FREE_CLASSES,
    capacityPerLevel: { amfiteatr: 175, koloseum: 300 },
  },
};

export const NEED_KEYS = Object.keys(NEEDS) as NeedKey[];

export const SATISFACTION = {
  initial: 70,
  // Body, o které se spokojenost za sekundu přiblíží k cíli
  changePerSecond: 0.2,
  // Pod touto hodnotou lidé odcházejí
  leaveBelow: 25,
  // Od této hodnoty se odešlí vracejí
  returnFrom: 50,
  // Za kolik sekund odejde nebo se vrátí jeden člověk z každé třídy
  migrationInterval: 10,
};

// Vliv spokojenosti na bonus budovy; mezi body se hodnota plynule mění
export const PRODUCTION_EFFECT: { satisfaction: number; effect: number }[] = [
  { satisfaction: 0, effect: -0.3 },
  { satisfaction: 25, effect: -0.15 },
  { satisfaction: 50, effect: 0 },
  { satisfaction: 80, effect: 0 },
  { satisfaction: 100, effect: 0.15 },
];

export function getUnrestMessage(settlementName: string): MessageConfig {
  return {
    title: `Nepokoje v sídle ${settlementName}`,
    text: "Lidé jsou nespokojení, hůře pracují a ti bez práce začínají odcházet. Zajisti jim dost jídla a podívej se v přehledu spokojenosti sídla, co dalšího postrádají. Až se jejich život zlepší, vrátí se.",
    video: "badNews_01.mp4",
  };
}
