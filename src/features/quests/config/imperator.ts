import type { QuestConfig } from "../types";

export const IMPERATOR_QUESTS: QuestConfig[] = [
  {
    id: "rise_1",
    age: "Imperátor",
    title: "Věčné město",
    description: "Rozšiř říši o nová města.",
    objectives: [{ type: "settlements", age: "Město", count: 3 }],
    reward: { vliv: 300 },
  },
  {
    id: "rise_2",
    age: "Imperátor",
    title: "Zlatý poklad",
    description: "Nashromáždi obrovský zlatý poklad.",
    objectives: [{ type: "have_resource", resource: "zlato", amount: 2000 }],
    reward: { vliv: 500 },
  },
  {
    id: "rise_3",
    age: "Imperátor",
    title: "Armáda otroků",
    description: "Zajisti dostatek pracovní síly pro říši.",
    unlockCondition: [{ type: "build", buildingKey: "radnice", minLevel: 2, count: 1 }],
    objectives: [{ type: "population", cls: "otroci", amount: 500 }],
    reward: { zelezo: 1000 },
  },
  {
    id: "rise_4",
    age: "Imperátor",
    title: "Velký senát",
    description: "Postav honosné vily pro senátory říše.",
    unlockCondition: [{ type: "build", buildingKey: "vila", minLevel: 3, count: 1 }],
    objectives: [{ type: "build", buildingKey: "vila", minLevel: 3, count: 3 }],
    reward: { zlato: 200, vliv: 500 },
  },
  {
    id: "rise_5",
    age: "Imperátor",
    title: "Triumf",
    description: "Uspořádej velkolepý triumf na počest říšské moci.",
    unlockCondition: [{ type: "build", buildingKey: "radnice", minLevel: 3, count: 1 }],
    objectives: [
      { type: "pay_resource", resource: "jidlo", amount: 5000 },
      { type: "pay_resource", resource: "zlato", amount: 1000 },
    ],
    reward: { vliv: 1000 },
  },
];
