import type { QuestConfig } from "../types";

export const PROKONZUL_QUESTS: QuestConfig[] = [
  {
    id: "provincie_1",
    age: "Prokonzul",
    title: "Impérium roste",
    description: "Založ dostatek vesnic pro rozrůstající se provincii.",
    objectives: [{ type: "settlements", age: "Město", count: 3 }],
    reward: { vliv: 1000 },
  },
  {
    id: "provincie_2",
    age: "Prokonzul",
    title: "Kamenné základy",
    description: "Nashromáždi zásoby kamene pro velké stavby.",
    objectives: [{ type: "have_resource", resource: "kamen", amount: 5000 }],
    reward: { vliv: 800 },
  },
  {
    id: "provincie_3",
    age: "Prokonzul",
    title: "Stříbrné doly",
    description: "Nagromaždi stříbro z dolů v provincii.",
    unlockCondition: [{ type: "build", buildingKey: "lom", minLevel: 2, count: 1 }],
    objectives: [{ type: "have_resource", resource: "stribro", amount: 500 }],
    reward: { zlato: 500 },
  },
  {
    id: "provincie_4",
    age: "Prokonzul",
    title: "Zlatý věk",
    description: "Postav honosnou vilu hodnou provincie.",
    unlockCondition: [{ type: "build", buildingKey: "vila", minLevel: 2, count: 1 }],
    objectives: [{ type: "build", buildingKey: "vila", minLevel: 3, count: 1 }],
    reward: { vliv: 200, stribro: 200 },
    message: {
      title: "Nový úkol: Zlatý věk",
      text: "Provincie je mocná, ale chybí jí symbol bohatství. Vybuduj grand vilu třetí úrovně a potvrd tak přechod do zlatého věku provincie.",
    },
  },
  {
    id: "provincie_5",
    age: "Prokonzul",
    title: "Tributum",
    description: "Odveď tribut císaři z produkce provincie.",
    unlockCondition: [{ type: "build", buildingKey: "radnice", minLevel: 2, count: 1 }],
    objectives: [
      { type: "pay_resource", resource: "jidlo", amount: 50000 },
      { type: "pay_resource", resource: "stribro", amount: 5000 },
      { type: "pay_resource", resource: "zlato", amount: 1000 },
    ],
    reward: { vliv: 20000 },
  },
];
