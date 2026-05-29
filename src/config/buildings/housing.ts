import type { RawBuildingMap } from "./types";

export default {
    vesnickydum: {
    name: "Vesnický dům",
    requires: ["cesta", "lovec", "drevorubec"],
    description: "Jednoduché venkovské obydlí. Přiláká první obyvatele sídla.",
    maxPerSettlementByAge: { Osada: 4, Vesnice: 6 },
    affects: ["vliv"],
    workers: { otroci: 0, plebejci: 0, patricijove: 0 },
    minAge: "Osada",
    maxLevelByAge: { Osada: 2, Vesnice: 3 },
    levels: [
      {
        level: 1,
        multiplierBonus: 0.1,
        cost: { drevo: 8, kamen: 3 },
        populationBonus: { otroci: 3, plebejci: 2, patricijove: 0 },
      },
      {
        level: 2,
          settlementRequires: [
            { buildingKey: "lovec", minCount: 1, minLevel: 2 }
        ],
        multiplierBonus: 0.2,
        cost: { drevo: 15, kamen: 8, zelezo: 2 },
        populationBonus: { otroci: 2, plebejci: 1, patricijove: 0 },
      },
      {
        level: 3,
        multiplierBonus: 0.4,
        cost: { drevo: 150, kamen: 80, zelezo: 20 },
        populationBonus: { otroci: 2, plebejci: 2, patricijove: 0 },
      },
    ],
  },
  dum: {
    name: "Domus",
    requires: ["cesta", ["vesnickydum"], ["studna"]],
    settlementRequires: [
    { buildingKey: "vesnickydum", minCount: 2, minLevel: 1 }
    ],
    description: "Skromné měšťanské obydlí. Přiláká nové obyvatele.",
    maxPerSettlementByAge: { Osada: 2, Vesnice: 3, Město: 5 },
    affects: ["vliv", "stribro"],
    workers: { otroci: 0, plebejci: 0, patricijove: 0 },
    minAge: "Osada",
    maxLevelByAge: { Osada: 2, Vesnice: 2, Město: 3 },
    levels: [
      {
        level: 1,
        multiplierBonus: { vliv: 0.2, stribro: 0.1 },
        cost: { drevo: 15, kamen: 5 },
        populationBonus: { otroci: 8, plebejci: 4, patricijove: 0 },
      },
      {
        level: 2,
        minPlayerAge: "Prétor",
        multiplierBonus: { vliv: 0.35, stribro: 0.2 },
        cost: { drevo: 30, kamen: 15, zelezo: 3 },
        populationBonus: { otroci: 4, plebejci: 2, patricijove: 0 },
      },
      {
        level: 3,
        multiplierBonus: { vliv: 0.4, stribro: 0.3 },
        cost: { drevo: 60, kamen: 30, zelezo: 10 },
        populationBonus: { otroci: 5, plebejci: 3, patricijove: 0 },
      },
    ],
  },
  insula: {
    name: "Insulá",
    allowedGrids: ["main", "city"],
    requires: ["dum"],
    description: "Zvyšuje vliv sídla. Přivábe nové obyvatele (+10 otroků, +5 plebejců).",
    maxPerSettlementByAge: { Město: 3, Provincie: 4, Říše: 5 },
    affects: ["vliv", "stribro"],
    workers: { otroci: 0, plebejci: 1, patricijove: 0 },
    minAge: "Město",
    maxLevelByAge: { Město: 3, Provincie: 4, Říše: 5 },
    levels: [
      {
        level: 1,
        multiplierBonus: { vliv: 0.3, stribro: 0.2 },
        cost: { drevo: 25, kamen: 10 },
        populationBonus: { otroci: 10, plebejci: 5, patricijove: 0 },
      },
      {
        level: 2,
        multiplierBonus: { vliv: 0.5, stribro: 0.3 },
        cost: { drevo: 50, kamen: 25, zelezo: 5 },
        populationBonus: { otroci: 7, plebejci: 3, patricijove: 0 },
      },
      {
        level: 3,
        multiplierBonus: { vliv: 0.7, stribro: 0.5 },
        cost: { drevo: 100, kamen: 50, zelezo: 20 },
        populationBonus: { otroci: 5, plebejci: 2, patricijove: 0 },
      },
      {
        level: 4,
        multiplierBonus: { vliv: 0.8, stribro: 0.7 },
        cost: { drevo: 1000, kamen: 500, zelezo: 200 },
        populationBonus: { otroci: 8, plebejci: 4, patricijove: 0 },
      },
      {
        level: 5,
        multiplierBonus: { vliv: 1.0, stribro: 0.9 },
        cost: { drevo: 1500, kamen: 900, zelezo: 400 },
        populationBonus: { otroci: 4, plebejci: 4, patricijove: 1 },
      },
    ],
  },
  vila: {
    name: "Vila",
    allowedGrids: ["main", "city"],
    buildTimeMultiplier: 2,
    requires: ["cesta", ["studna"], ["dum", "insula"], "mlyn", "sklad", "lom", "pila", "hrncir", "sypka"],
    description: "Luxusní sídlo patricijů. Zvyšuje vliv, produkci zlata a stříbra. Přiláká +2 patricije.",
    maxPerSettlementByAge: { Vesnice: 1, Město: 4, Provincie: 5, Říše: 6 },
    affects: ["vliv", "zlato", "stribro"],
    workers: { otroci: 10, plebejci: 2, patricijove: 1 },
    minAge: "Vesnice",
    maxLevelByAge: { Vesnice: 2, Město: 2, Provincie: 3 },
    levels: [
      {
        level: 1,
        multiplierBonus: { vliv: 0.3, zlato: 0.5, stribro: 0.4 },
        cost: { drevo: 50, kamen: 30, stribro: 10, zlato: 5 },
        populationBonus: { otroci: 10, plebejci: 2, patricijove: 2 },
      },
      {
        level: 2,
        multiplierBonus: { vliv: 0.6, zlato: 1.0, stribro: 0.8 },
        cost: { drevo: 100, kamen: 60, stribro: 25, zlato: 15 },
        populationBonus: { otroci: 5, plebejci: 2, patricijove: 2 },
      },
      {
        level: 3,
        multiplierBonus: { vliv: 1.0, zlato: 1.8, stribro: 1.4 },
        cost: { drevo: 180, kamen: 120, stribro: 50, zlato: 30 },
        populationBonus: { otroci: 0, plebejci: 0, patricijove: 1 },
      },
    ],
  },
  palac: {
    name: "Palác",
    buildTimeMultiplier: 3,
    allowedGrids: ["city"],
    requires: ["vila", "radnice", "amfiteatr"],
    description: "Okázalý imperiální palác. Symbol moci přinášející obrovský vliv, zlato i stříbro.",
    maxPerSettlementByAge: { Provincie: 1, Říše: 1 },
    affects: ["vliv", "zlato", "stribro"],
    workers: { otroci: 15, plebejci: 3, patricijove: 3 },
    minAge: "Provincie",
    maxLevelByAge: { Provincie: 2, Říše: 3 },
    levels: [
      {
        level: 1,
        multiplierBonus: { vliv: 1.0, zlato: 0.8, stribro: 0.6 },
        cost: { drevo: 200, kamen: 300, zelezo: 100, stribro: 80, zlato: 30 },
        populationBonus: { otroci: 15, plebejci: 5, patricijove: 3 },
      },
      {
        level: 2,
        multiplierBonus: { vliv: 2.0, zlato: 1.6, stribro: 1.2 },
        cost: { drevo: 400, kamen: 600, zelezo: 200, stribro: 160, zlato: 80 },
        populationBonus: { otroci: 10, plebejci: 0, patricijove: 2 },
      },
      {
        level: 3,
        multiplierBonus: { vliv: 3.5, zlato: 2.8, stribro: 2.0 },
        cost: { drevo: 800, kamen: 1200, zelezo: 400, stribro: 320, zlato: 200 },
        populationBonus: { otroci: 0, plebejci: 0, patricijove: 2 },
      },
    ],
  },
} satisfies RawBuildingMap;
