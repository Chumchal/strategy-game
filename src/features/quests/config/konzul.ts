import type { QuestConfig } from "../types";

export const KONZUL_QUESTS: QuestConfig[] = [
  {
    id: "mesto_1",
    age: "Konzul",
    title: "Správa města",
    unlockCondition: [{ type: "build", buildingKey: "radnice", minLevel: 1, count: 1 }],
    description: "Založ centrum města a zřiď tam radnici pro správu rostoucího města.",
    objectives: [
      { type: "build", buildingKey: "centrum", minLevel: 1, count: 1 },
      { type: "build", buildingKey: "radnice", minLevel: 1, count: 1 },
    ],
    reward: { vliv: 20 },
  },
  {
    id: "mesto_2",
    age: "Konzul",
    title: "Zásoby pro expanzi",
    description: "Nashromáždi dostatek železa pro budoucí rozvoj.",
    objectives: [{ type: "have_resource", resource: "zelezo", amount: 500 }],
    reward: { vliv: 30 },
  },
  {
    id: "mesto_3",
    age: "Konzul",
    title: "Patricijská čtvrť",
    description: "Vybuduj patricijskou čtvrť s vilami.",
    unlockCondition: [{ type: "build", buildingKey: "radnice", minLevel: 1, count: 1 }],
    objectives: [{ type: "build", buildingKey: "vila", minLevel: 1, count: 2 }],
    reward: { zlato: 20, vliv: 15 },
    message: {
      title: "Nový úkol: Patricijská čtvrť",
      text: "Radnice stojí a město potřebuje okrsek hodný patricijů. Postav dvě vily a přilárej do města zlatem a vlivem.",
    },
  },
  {
    id: "mesto_4",
    age: "Konzul",
    title: "Sklady plné",
    description: "Postav sklady pro uchování surovin.",
    unlockCondition: [{ type: "build", buildingKey: "lom", minLevel: 1, count: 1 }],
    objectives: [{ type: "build", buildingKey: "sklad", minLevel: 1, count: 2 }],
    reward: { kamen: 500, drevo: 500 },
  },
  {
    id: "mesto_5",
    age: "Konzul",
    title: "Senátní daň",
    description: "Odveď daň senátu v Římě.",
    unlockCondition: [{ type: "build", buildingKey: "vila", minLevel: 2, count: 1 }],
    objectives: [
      { type: "pay_resource", resource: "jidlo", amount: 2500 },
      { type: "pay_resource", resource: "stribro", amount: 200 },
    ],
    reward: { zlato: 30, vliv: 50 },
  },
];
