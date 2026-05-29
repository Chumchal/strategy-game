import type { RawBuildingMap } from "./types";

export default {
  lovec: {
    name: "Lovecká chata",
    description: "Lovci zásobují sídlo masem z okolních lesů.",
    maxPerSettlementByAge: { Osada: 2, Vesnice: 3, Město: 3 },
    affects: ["jidlo"],
    workers: { otroci: 2, plebejci: 1, patricijove: 0 },
    minAge: "Osada",
    maxLevelByAge: { Osada: 2, Vesnice: 3, Město: 4 },
    levels: [
      { level: 1, multiplierBonus: 0.25, cost: { drevo: 20, zelezo: 5 } },
      { level: 2, 
        settlementRequires: [
          { buildingKey: "vesnickydum", minCount: 3, minLevel: 1 }
        ],
        multiplierBonus: 0.5, cost: { drevo: 40, kamen: 10, zelezo: 10 } },
      { level: 3, multiplierBonus: 0.9, cost: { drevo: 70, kamen: 20, zelezo: 20 } },
    ],
  },
    rybnik: {
    name: "Rybník",
    requires: ["cesta", "lovec", "drevorubec"],
    description: "Zásobuje sídlo rybami. Vyžaduje přístup k vodě.",
    maxPerSettlementByAge: { Osada: 2, Vesnice: 3, Město: 4 },
    affects: ["jidlo"],
    workers: { otroci: 2, plebejci: 1, patricijove: 0 },
    minAge: "Osada",
    maxLevelByAge: { Osada: 2, Vesnice: 3, Město: 4 },
    levels: [
      { level: 1, multiplierBonus: 0.4, cost: { drevo: 15, kamen: 10 } },
      { level: 2,
        settlementRequires: [
          { buildingKey: "vesnickydum", minCount: 3, minLevel: 2 }
        ],
        multiplierBonus: 0.7, cost: { drevo: 30, kamen: 20, zelezo: 5 } },
      { level: 3, multiplierBonus: 0.9, cost: { drevo: 60, kamen: 40, zelezo: 10 } },
      { level: 4, multiplierBonus: 1.5, cost: { drevo: 200, kamen: 150, zelezo: 80 } },
    ],
  },
  farma: {
    name: "Farma",
    requires: ["cesta", ["dum", "vesnickydum"], ["studna"]],
    description: "Zvyšuje produkci jídla",
    maxPerSettlementByAge: { Osada: 3, Vesnice: 4, Město: 5 },
    affects: ["jidlo"],
    workers: { otroci: 3, plebejci: 1, patricijove: 0 },
    minAge: "Osada",
    maxLevelByAge: { Osada: 2, Vesnice: 3, Město: 4, Provincie: 5 },
    levels: [
      { level: 1, multiplierBonus: 0.4, cost: { drevo: 20, kamen: 5 } },
      { level: 2,
        workers: { otroci: 7, plebejci: 2, patricijove: 0 },
        requires: [["oltar", "malychram", "chram"]],
        multiplierBonus: 0.7,
        cost: { drevo: 40, kamen: 15, zelezo: 5 } 
      },
      { level: 3, multiplierBonus: 1.0, cost: { drevo: 80, kamen: 30, zelezo: 15 } },
      { level: 4, multiplierBonus: 2.0, cost: { drevo: 280, kamen: 230, zelezo: 150 } },
      { level: 5, multiplierBonus: 3.0, cost: { drevo: 1500, kamen: 1400, zelezo: 1300 } },
    ],
  },


  mlyn: {
    name: "Mlýn",
    requires: ["farma", "pila"],
    description: "Zvyšuje produkci jídla",
    maxPerSettlementByAge: { Vesnice: 2, Město: 4, Provincie: 5 },
    affects: ["jidlo"],
    workers: { otroci: 4, plebejci: 2, patricijove: 0 },
    minAge: "Vesnice",
    maxLevelByAge: { Vesnice: 2, Město: 4, Provincie: 5 },
    levels: [
      { level: 1, multiplierBonus: 0.5, cost: { drevo: 20, kamen: 5 } },
      { level: 2, multiplierBonus: 1.0, cost: { drevo: 40, kamen: 15, zelezo: 5 } },
      { level: 3, multiplierBonus: 1.5, cost: { drevo: 80, kamen: 30, zelezo: 15 } },
      { level: 4, multiplierBonus: 2.0, cost: { drevo: 280, kamen: 230, zelezo: 150 } },
      { level: 5, multiplierBonus: 3.0, cost: { drevo: 1500, kamen: 1400, zelezo: 1300 } },
    ],
  },
  pekarna: {
    name: "Pekárna",
    requires: ["mlyn"],
    description: "Zvyšuje produkci jídla",
    maxPerSettlementByAge: { Město: 3, Provincie: 4, Říše: 5 },
    affects: ["jidlo"],
    workers: { otroci: 6, plebejci: 2, patricijove: 0 },
    minAge: "Město",
    maxLevelByAge: { Město: 2, Provincie: 5 },
    levels: [
      { level: 1, multiplierBonus: 0.5, cost: { drevo: 20, kamen: 5 } },
      { level: 2, multiplierBonus: 1.0, cost: { drevo: 40, kamen: 15, zelezo: 5 } },
      { level: 3, multiplierBonus: 1.5, cost: { drevo: 80, kamen: 30, zelezo: 15 } },
      { level: 4, multiplierBonus: 2.0, cost: { drevo: 280, kamen: 230, zelezo: 150 } },
      { level: 5, multiplierBonus: 3.0, cost: { drevo: 1500, kamen: 1400, zelezo: 1300 } },
    ],
  },
  vinice: {
    name: "Vinice",
    requires: ["farma", "insula"],
    description: "Produkuje jídlo a stříbro z pěstování vinné révy.",
    maxPerSettlementByAge: { Vesnice: 1, Město: 2, Provincie: 3 },
    affects: ["jidlo", "stribro"],
    workers: { otroci: 2, plebejci: 1, patricijove: 0 },
    minAge: "Město",
    maxLevelByAge: { Město: 3, Provincie: 4, Říše: 5 },
    levels: [
      {
        level: 1,
        multiplierBonus: { jidlo: 0.3, stribro: 0.1 },
        cost: { drevo: 25, kamen: 15, zelezo: 5 },
      },
      {
        level: 2,
        multiplierBonus: { jidlo: 0.6, stribro: 0.2 },
        cost: { drevo: 50, kamen: 30, zelezo: 15 },
      },
      {
        level: 3,
        multiplierBonus: { jidlo: 1.0, stribro: 0.35 },
        cost: { drevo: 100, kamen: 60, zelezo: 30, stribro: 10 },
      },
    ],
  },
} satisfies RawBuildingMap;
