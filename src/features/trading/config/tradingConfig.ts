export const BASIC_TRADE_KEYS = ["jidlo", "drevo", "kamen", "zelezo"] as const;
export type BasicTradeKey = (typeof BASIC_TRADE_KEYS)[number];

export const TRADING_CONFIG = {
  // Budova aktivující obchod
  marketBuildingKey: "trznice",

  // Minimální úroveň tržnice pro Úplatky a Půjčky (konfigurovatelné)
  bribeMinMarketLevel: 1,
  loanMinMarketLevel: 1,

  // Lv3a Úplatky: podmínka budovy (konfigurovatelná)
  bribeRequires: { buildingKey: "vila", minLevel: 2 },

  // Lv3b Půjčky: podmínka budovy (konfigurovatelná)
  loanRequires: { buildingKey: "vila", minLevel: 2 },

  // Lv1: základní suroviny <-> stříbro
  // sell = kolik surovin za 1 stříbro; buy = kolik surovin dostaneme za 1 stříbro
  basicTrades: {
    jidlo: { sell: 100, buy: 80 },
    drevo: { sell: 70, buy: 60 },
    kamen: { sell: 50, buy: 40 },
    zelezo: { sell: 30, buy: 24 },
  } as Record<BasicTradeKey, { sell: number; buy: number }>,

  // Lv2: zlato <-> stříbro
  goldSilver: {
    goldToSilver: 10, // 1 zlato -> 10 stříbra
    silverToGold: 12, // 12 stříbra -> 1 zlato
  },

  // Lv3a: Úplatky (zlato -> vliv)
  bribeRate: 50, // 1 zlato -> 500 vlivu

  // Lv3b: Půjčky (vliv -> zlato, generuje dluh)
  loanRate: 10, // 10 vlivu = 1 dluh jednotka = 1 zlato

  // Dluhový drain: vliv/s za každou dluhovou jednotku
  debtDrainPerUnit: 0.005,

  // Hranice dluhu pro zobrazení varování
  debtWarningThreshold: 500,

  // Obchodní dohody (automatické obchodování)
  autoTradeBuildingKey: "pristav",
  autoTradeMinLevel: 1,
  autoTradeMaxSilverPerSecond: 2,
};
