// Sousedé, kteří budově pomáhají nebo škodí
export interface AdjacencyRule {
  good: string[];
  bad?: string[];
}

// Změna bonusu budovy za jednoho souseda a nejvyšší možný součet
export const ADJACENCY_STEP = 0.1;
export const ADJACENCY_LIMIT = 0.3;

const NOISY_BUILDINGS = ["lom", "kovarna", "pila"];
const SMALL_HOUSE: AdjacencyRule = { good: ["studna", "oltar", "fontana"], bad: NOISY_BUILDINGS };
const MILITARY_CAMPS = ["kasarna", "castrum", "staje"];
const RICH_HOUSE: AdjacencyRule = {
  good: ["fontana", "chram", "malychram", "lazne", "forum"],
  bad: [...NOISY_BUILDINGS, ...MILITARY_CAMPS, "insula"],
};

export const ADJACENCY_RULES: Record<string, AdjacencyRule> = {
  // Jídlo
  farma: { good: ["studna", "sypka", "mlyn"], bad: ["lom", "kovarna"] },
  mlyn: { good: ["farma", "sypka", "pekarna"] },
  pekarna: { good: ["mlyn", "trznice"] },
  rybnik: { good: ["lovec", "pristav"], bad: ["kovarna", "hrncir"] },
  lovec: { good: ["drevorubec", "rybnik"], bad: ["cesta"] },
  vinice: { good: ["studna", "akvadukt", "trznice"], bad: ["lom", "kovarna"] },

  // Výroba a obchod
  drevorubec: { good: ["pila"] },
  pila: { good: ["drevorubec", "sklad"] },
  lom: { good: ["kovarna", "cesta"] },
  kovarna: { good: ["lom", "sklad"] },
  hrncir: { good: ["trznice", "studna"] },
  trznice: { good: ["cesta", "pristav", "hrncir", "sklad"] },

  // Bydlení
  vesnickydum: SMALL_HOUSE,
  dum: SMALL_HOUSE,
  insula: { good: ["fontana", "lazne", "trznice"], bad: NOISY_BUILDINGS },
  vila: RICH_HOUSE,
  palac: RICH_HOUSE,

  // Vojenství: sousedství mění bonusy obrany, síly jednotek a náboru
  palisada: { good: ["straznice", "strazniVez"] },
  hradby: { good: ["castraPraetoria"] },
  zbrojnice: { good: ["kovarna", "kasarna", "castrum"], bad: ["chram", "lazne"] },
  limes: { good: ["castrum", "strazniVez"] },
  campusMartius: { good: ["castrum", "kasarna", "staje"], bad: ["vila", "palac"] },
};
