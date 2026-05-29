import type { ResourceKey, Age } from "@/core/types/game";
import type { MessageConfig } from "@/config/messages";

export type QuestObjective =
  | { type: "build"; buildingKey: string; minLevel: number; count: number }
  | { type: "have_resource"; resource: ResourceKey; amount: number }
  | { type: "pay_resource"; resource: ResourceKey; amount: number }
  | { type: "population"; cls: "otroci" | "plebejci" | "patricijove"; amount: number }
  | { type: "settlements"; age: Age; count: number };

export interface QuestConfig {
  id: string;
  age: Age;
  title: string;
  description: string;
  unlockCondition?: {
    buildingKey: string;
    minLevel?: number;
  };
  objectives: QuestObjective[];
  reward: Partial<Record<ResourceKey, number>>;
  message?: MessageConfig;
}

export const QUESTS: QuestConfig[] = [
  // Osada
  {
    id: "osada_1",
    age: "Osada",
    title: "Kamenná stezka",
    description: "Propoj osadu kamennou cestou.",
    unlockCondition: { buildingKey: "drevorubec", minLevel: 1 },
    objectives: [{ type: "build", buildingKey: "cesta", minLevel: 1, count: 1 }],
    reward: { vliv: 2, drevo: 50 },
    message: {
      autoOpen: false,
      title: "Nový úkol: Kamenná stezka",
      text: "Propoj osadu kamennou cestou a zlepši komunikaci mezi obyvateli.",
    },
  },
  {
    id: "osada_2",
    age: "Osada",
    title: "Zdroj vody",
    description: "Zajisti osadě čistou vodu.",
    unlockCondition: { buildingKey: "vesnickydum", minLevel: 1 },
    objectives: [{ type: "build", buildingKey: "studna", minLevel: 1, count: 1 }],
    reward: { jidlo: 200 },
    message: {
      title: "Nový úkol: Zdroj vody",
      text: "Osada potřebuje čistou vodu. Postav studnu a zajisti svým lidem přístup k vodě.",
    },
  },
  {
    id: "osada_3",
    age: "Osada",
    unlockCondition: { buildingKey: "studna", minLevel: 1 },
    title: "Orná půda",
    description: "Založ základy zemědělství - postav první farmy.",
    objectives: [{ type: "build", buildingKey: "farma", minLevel: 2, count: 3 }],
    reward: { jidlo: 300 },
    message: {
      title: "Nový úkol: Zajisti úrodu",
      text: "Bez jídla nemůžeš přežít. Zajisti dostatečnou obživu pro tvoje lidi a postav tři farmy druhé úrovně, aby osada mohla prosperovat.",
    },
  },
  {
    id: "osada_4",
    age: "Osada",
    title: "Naléhavá pomoc",
    description: "Sousední město zachvátil požár a zničil veškerou úrodu. Pošli pomoc v podobě jídla a dřeva.",
    unlockCondition: { buildingKey: "studna", minLevel: 1 },
    objectives: [
      { type: "pay_resource", resource: "jidlo", amount: 500 },
      { type: "pay_resource", resource: "drevo", amount: 200 },
    ],
    reward: { vliv: 5 },
    message: {
      video: "message.mp4",
      title: "Nový úkol: Naléhavá pomoc",
      text: "Sousední město zachvátil požár a zničil veškerou úrodu. Pošli pomoc v podobě jídla a dřeva.",
    },
  },
  {
    id: "osada_5",
    age: "Osada",
    title: "První oběť bohům",
    description: "Daruj bohům jídlo a dřevo jako poděkování za ochranu.",
    unlockCondition: { buildingKey: "farma", minLevel: 1 },
    objectives: [
      { type: "build", buildingKey: "oltar", minLevel: 1, count: 1 },
      { type: "pay_resource", resource: "jidlo", amount: 200 },
      { type: "pay_resource", resource: "drevo", amount: 50 },
    ],
    reward: { kamen: 100, vliv: 3 },
    message: {
      title: "Nový úkol: První oběť bohům",
      text: "Bohové se dívají na tvou osadu. Postav oltář a daruj jim jídlo a dřevo jako projev úcty — jejich přízeň ti přinese kámen a vliv.",
    },
  },

  // Vesnice
  {
    id: "vesnice_1",
    age: "Vesnice",
    title: "Rozšíření polí",
    description: "Rozšiř zemědělskou výrobu na vesnici.",
    objectives: [{ type: "build", buildingKey: "farma", minLevel: 1, count: 3 }],
    reward: { jidlo: 500 },
  },
  {
    id: "vesnice_2",
    age: "Vesnice",
    title: "Tesaři",
    description: "Zajisti dostatek dřeva pro rozvoj vesnice.",
    objectives: [{ type: "build", buildingKey: "pila", minLevel: 1, count: 2 }],
    reward: { drevo: 300 },
  },
  {
    id: "vesnice_3",
    age: "Vesnice",
    title: "Lom na kámen",
    description: "Postav lom a začni těžit stavební kámen.",
    unlockCondition: { buildingKey: "pila", minLevel: 1 },
    objectives: [{ type: "build", buildingKey: "lom", minLevel: 1, count: 1 }],
    reward: { kamen: 200 },
  },
  {
    id: "vesnice_4",
    age: "Vesnice",
    title: "Patricijský příbytek",
    description: "Postav vilu pro patricijskou vrstvu.",
    unlockCondition: { buildingKey: "dum", minLevel: 1},
    objectives: [{ type: "build", buildingKey: "vila", minLevel: 1, count: 1 }],
    reward: { vliv: 5, stribro: 30 },
    message: {
      title: "Nový úkol: Patricijský příbytek",
      text: "Patricijové vesnice požadují důstojný příbytek hodný jejich stavu. Postav vilu a získej vliv i stříbro od mocných rodin.",
    },
  },
  {
    id: "vesnice_5",
    age: "Vesnice",
    title: "Tribut prefektovi",
    description: "Pošli tribut prefektovi provincie.",
    unlockCondition: { buildingKey: "vila", minLevel: 1 },
    objectives: [
      { type: "pay_resource", resource: "jidlo", amount: 500 },
      { type: "pay_resource", resource: "kamen", amount: 100 },
    ],
    reward: { zlato: 10, vliv: 10 },
  },

  // Město
  {
    id: "mesto_1",
    age: "Město",
    title: "Správa města",
    description: "Zřiď radnici pro správu rostoucího města.",
    objectives: [{ type: "build", buildingKey: "radnice", minLevel: 1, count: 1 }],
    reward: { vliv: 20 },
  },
  {
    id: "mesto_2",
    age: "Město",
    title: "Zásoby pro expanzi",
    description: "Nashromáždi dostatek železa pro budoucí rozvoj.",
    objectives: [{ type: "have_resource", resource: "zelezo", amount: 500 }],
    reward: { vliv: 30 },
  },
  {
    id: "mesto_3",
    age: "Město",
    title: "Patricijská čtvrť",
    description: "Vybuduj patricijskou čtvrť s vilami.",
    unlockCondition: { buildingKey: "radnice", minLevel: 1 },
    objectives: [{ type: "build", buildingKey: "vila", minLevel: 1, count: 2 }],
    reward: { zlato: 20, vliv: 15 },
    message: {
      title: "Nový úkol: Patricijská čtvrť",
      text: "Radnice stojí a město potřebuje okrsek hodný patricijů. Postav dvě vily a přilárej do města zlatem a vlivem.",
    },
  },
  {
    id: "mesto_4",
    age: "Město",
    title: "Sklady plné",
    description: "Postav sklady pro uchování surovin.",
    unlockCondition: { buildingKey: "lom", minLevel: 1 },
    objectives: [{ type: "build", buildingKey: "sklad", minLevel: 1, count: 2 }],
    reward: { kamen: 500, drevo: 500 },
  },
  {
    id: "mesto_5",
    age: "Město",
    title: "Senátní daň",
    description: "Odveď daň senátu v Římě.",
    unlockCondition: { buildingKey: "vila", minLevel: 2 },
    objectives: [
      { type: "pay_resource", resource: "jidlo", amount: 1000 },
      { type: "pay_resource", resource: "stribro", amount: 200 },
    ],
    reward: { zlato: 30, vliv: 50 },
  },

  // Provincie
  {
    id: "provincie_1",
    age: "Provincie",
    title: "Impérium roste",
    description: "Založ dostatek vesnic pro rozrůstající se provincii.",
    objectives: [{ type: "settlements", age: "Vesnice", count: 3 }],
    reward: { vliv: 100 },
  },
  {
    id: "provincie_2",
    age: "Provincie",
    title: "Kamenné základy",
    description: "Nashromáždi zásoby kamene pro velké stavby.",
    objectives: [{ type: "have_resource", resource: "kamen", amount: 5000 }],
    reward: { vliv: 80 },
  },
  {
    id: "provincie_3",
    age: "Provincie",
    title: "Stříbrné doly",
    description: "Nagromaždi stříbro z dolů v provincii.",
    unlockCondition: { buildingKey: "lom", minLevel: 2 },
    objectives: [{ type: "have_resource", resource: "stribro", amount: 500 }],
    reward: { zlato: 50 },
  },
  {
    id: "provincie_4",
    age: "Provincie",
    title: "Zlatý věk",
    description: "Postav honosnou vilu hodnou provincie.",
    unlockCondition: { buildingKey: "vila", minLevel: 2 },
    objectives: [{ type: "build", buildingKey: "vila", minLevel: 3, count: 1 }],
    reward: { vliv: 200, stribro: 200 },
    message: {
      title: "Nový úkol: Zlatý věk",
      text: "Provincie je mocná, ale chybí jí symbol bohatství. Vybuduj grand vilu třetí úrovně a potvrd tak přechod do zlatého věku provincie.",
    },
  },
  {
    id: "provincie_5",
    age: "Provincie",
    title: "Tributum",
    description: "Odveď tribut císaři z produkce provincie.",
    unlockCondition: { buildingKey: "radnice", minLevel: 2 },
    objectives: [
      { type: "pay_resource", resource: "jidlo", amount: 2000 },
      { type: "pay_resource", resource: "stribro", amount: 500 },
    ],
    reward: { zlato: 100, vliv: 200 },
  },

  // Říše
  {
    id: "rise_1",
    age: "Říše",
    title: "Věčné město",
    description: "Rozšiř říši o nová města.",
    objectives: [{ type: "settlements", age: "Město", count: 3 }],
    reward: { vliv: 300 },
  },
  {
    id: "rise_2",
    age: "Říše",
    title: "Zlatý poklad",
    description: "Nashromáždi obrovský zlatý poklad.",
    objectives: [{ type: "have_resource", resource: "zlato", amount: 2000 }],
    reward: { vliv: 500 },
  },
  {
    id: "rise_3",
    age: "Říše",
    title: "Armáda otroků",
    description: "Zajisti dostatek pracovní síly pro říši.",
    unlockCondition: { buildingKey: "radnice", minLevel: 2 },
    objectives: [{ type: "population", cls: "otroci", amount: 500 }],
    reward: { zelezo: 1000 },
  },
  {
    id: "rise_4",
    age: "Říše",
    title: "Velký senát",
    description: "Postav honosné vily pro senátory říše.",
    unlockCondition: { buildingKey: "vila", minLevel: 3 },
    objectives: [{ type: "build", buildingKey: "vila", minLevel: 3, count: 3 }],
    reward: { zlato: 200, vliv: 500 },
  },
  {
    id: "rise_5",
    age: "Říše",
    title: "Triumf",
    description: "Uspořádej velkolepý triumf na počest říšské moci.",
    unlockCondition: { buildingKey: "radnice", minLevel: 3 },
    objectives: [
      { type: "pay_resource", resource: "jidlo", amount: 5000 },
      { type: "pay_resource", resource: "zlato", amount: 1000 },
    ],
    reward: { vliv: 1000 },
  },
];
