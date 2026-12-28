import type { QuestConfig } from "../types";

export const TRIBUN_QUESTS: QuestConfig[] = [
  {
    id: "osada_1",
    age: "Tribun",
    title: "Kamenná stezka",
    description: "Propoj osadu kamennou cestou.",
    unlockDelay: 5,
    unlockCondition: [
      { type: "build", buildingKey: "drevorubec", minLevel: 1, count: 1 },
      { type: "build", buildingKey: "lovec", minLevel: 1, count: 1 },
    ],
    objectives: [{ type: "build", buildingKey: "cesta", minLevel: 1, count: 1 }],
    reward: { drevo: 500, kamen: 300, vliv: 20 },
    message: {
      // autoOpen: false,
      title: "Nový úkol: Kamenná stezka",
      text: "Propoj osadu kamennou cestou a zlepši komunikaci ze světem.",
    },
  },
  {
    id: "osada_2",
    age: "Tribun",
    title: "Zdroj vody",
    description: "Zajisti osadě čistou vodu.",
    unlockCondition: [{ type: "build", buildingKey: "vesnickydum", minLevel: 1, count: 2 }],
    objectives: [{ type: "build", buildingKey: "studna", minLevel: 2, count: 1 }],
    reward: { jidlo: 500, drevo: 400, kamen: 200, zelezo: 150 },
    message: {
      image: "well.png",
      title: "Nový úkol: Zdroj vody",
      text: "Osada potřebuje čistou vodu. Postav studnu a vylepši ji na druhou úroveň; k tomu budeš potřebovat dva domy.",
    },
  },
  {
    id: "osada_3",
    age: "Tribun",
    title: "Bydlení pro všechny",
    description: "Zajisti osadě čisté bydlení pro všechny obyvatele.",
    unlockCondition: [
      { type: "build", buildingKey: "rybnik", minLevel: 1, count: 1 },
      { type: "build", buildingKey: "studna", minLevel: 1, count: 1 },
      { type: "build", buildingKey: "vesnickydum", minLevel: 1, count: 3 },
    ],
    objectives: [{ type: "build", buildingKey: "dum", minLevel: 1, count: 2 }],
    reward: { jidlo: 200, drevo: 600, kamen: 100, vliv: 20 },
    message: {
      // image: "well.png",
      title: "Nový úkol: Bydlení pro všechny",
      text: "Osada potřebuje čisté bydlení. Postav dva domy a zajisti svým lidem přístup k pohodlnému bydlení. Aby jsi mohl postavit nový dům postav nejdříve tři farmy a tři vesnické domy.",
    },
  },
  {
    id: "osada_4",
    age: "Tribun",
    unlockCondition: [{ type: "build", buildingKey: "studna", minLevel: 1, count: 1 }],
    title: "Orná půda",
    description: "Založ základy zemědělství - postav první farmy.",
    objectives: [{ type: "build", buildingKey: "farma", minLevel: 2, count: 2 }],
    reward: { jidlo: 800, drevo: 500, kamen: 300, zelezo: 100, vliv: 50 },
    message: {
      image: "farm.png",
      title: "Nový úkol: Zajisti úrodu",
      text: "Bez jídla nemůžeš přežít. Zajisti dostatečnou obživu pro tvoje lidi a vylepši dvě farmy na druhou úroveň, aby osada mohla prosperovat.",
    },
  },
  {
    id: "osada_5",
    age: "Tribun",
    title: "Naléhavá pomoc",
    description:
      "Sousední město zachvátil požár a zničil veškerou úrodu. Pošli pomoc v podobě jídla a dřeva.",
    unlockCondition: [{ type: "build", buildingKey: "farma", minLevel: 2, count: 1 }],
    objectives: [
      { type: "pay_resource", resource: "jidlo", amount: 500 },
      { type: "pay_resource", resource: "drevo", amount: 100 },
    ],
    reward: { vliv: 150 },
    message: {
      video: "badNews_01.mp4",
      title: "Nový úkol: Naléhavá pomoc",
      text: "Sousední město zachvátil požár a zničil veškerou úrodu. Pošli pomoc v podobě jídla a dřeva.",
    },
  },
  {
    id: "osada_6",
    age: "Tribun",
    title: "První oběť bohům",
    description: "Daruj bohům jídlo jako poděkování za ochranu.",
    unlockCondition: [{ type: "build", buildingKey: "farma", minLevel: 1, count: 1 }],
    objectives: [
      { type: "build", buildingKey: "oltar", minLevel: 1, count: 1 },
      { type: "pay_resource", resource: "jidlo", amount: 700 },
    ],
    reward: { drevo: 800, kamen: 700, vliv: 50 },
    message: {
      video: "ritual_01.mp4",
      title: "Nový úkol: První oběť bohům",
      text: "Bohové se dívají na tvou osadu. Postav oltář a daruj jim jídlo jako projev úcty — jejich přízeň ti přinese dřevo, kámen a vliv. Nejdříve musíš postavit farmu a dům, aby jsi mohl postavit oltář.",
    },
  },
  {
    id: "osada_7",
    age: "Tribun",
    title: "Dřevo je základ",
    description: "Mněj minimálně dva dřevorubce pro plynulou dodávku dřeva.",
    unlockCondition: [
      { type: "build", buildingKey: "cesta", minLevel: 1, count: 1 },
      { type: "build", buildingKey: "vesnickydum", minLevel: 1, count: 2 },
    ],
    objectives: [{ type: "build", buildingKey: "drevorubec", minLevel: 1, count: 2 }],
    reward: { drevo: 1500, kamen: 400 },
    message: {
      video: "lumberjack_01.mp4",
      title: "Nový úkol: Dřevo je základ",
      text: "Dřevo je základ pro výstavbu a zemědělství. Postav dva dřevorubce a zajisti dostatek dřeva pro tvou osadu.",
    },
  },
  {
    id: "osada_pruzkum",
    age: "Tribun",
    title: "Co je za kopcem",
    description: "Vyšli na mapě říše zvědy a prozkoumej tři pole v okolí.",
    unlockCondition: [{ type: "build", buildingKey: "vesnickydum", minLevel: 1, count: 1 }],
    objectives: [{ type: "explored", count: 3 }],
    reward: { drevo: 300, zelezo: 50, vliv: 20 },
    message: {
      autoOpen: false,
      title: "Nový úkol: Co je za kopcem",
      text: "Okolí osady zatím nikdo nezná. Otevři mapu, vyber pole s otazníkem a vyšli tam zvědy. Mohou přinést suroviny, stříbro i vliv.",
    },
  },
];
