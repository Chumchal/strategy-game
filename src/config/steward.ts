import type { ResourceAmounts, ResourceKey, StewardTraitId } from "@/core/types/game";

export const STEWARD = {
  // Budova, ze které se správci řídí
  buildingKey: "radnice",
  // Nejvyšší počet správců podle nejvyšší funkční radnice; index 0 = úroveň 1
  maxByLevel: [2, 4, 6],
  hireCost: { zlato: 20 } as ResourceAmounts,
  // Plat jednoho pracujícího správce za herní minutu; povaha ho může změnit
  salary: { zlato: 2 } as ResourceAmounts,
  // Suroviny, které lze správci přidělit na stavbu
  resources: ["drevo", "kamen", "zelezo", "stribro", "zlato"] as ResourceKey[],
  // Úroveň radnice, od které může správce čerpat přímo z pokladny
  autoDrawLevel: 2,
  // Výchozí nejvyšší podíl zásoby, který smí odčerpat na jednu stavbu, a krok jeho nastavení
  defaultDrawShare: 0.2,
  drawShareStep: 0.05,
  // Když jídlo ubývá a zásoba nevydrží tolik sekund, správce nepřidává obyvatele
  minFoodSeconds: 600,
  // Z kolika kandidátů se při najímání vybírá
  candidates: 3,
};

export interface StewardTraitConfig {
  label: string;
  description: string;
  // Plat místo výchozího
  salary?: ResourceAmounts;
  // Sleva z ceny a doby jeho staveb
  costDiscount?: number;
  timeDiscount?: number;
  // Body k cílové spokojenosti spravovaného sídla
  satisfaction?: number;
  // Násobič získané zkušenosti
  experienceRate?: number;
}

export const STEWARD_TRAITS: Record<StewardTraitId, StewardTraitConfig> = {
  thrifty: {
    label: "Šetřivý",
    description: "Jeho stavby jsou o 10 % levnější, chce ale vyšší plat.",
    salary: { zlato: 3 },
    costDiscount: 0.1,
  },
  diligent: {
    label: "Pilný",
    description: "Jeho stavby trvají o 25 % kratší dobu, chce ale vyšší plat.",
    salary: { zlato: 3 },
    timeDiscount: 0.25,
  },
  popular: {
    label: "Oblíbený",
    description: "Spokojenost obyvatel sídla míří o 5 bodů výš.",
    satisfaction: 5,
  },
  modest: {
    label: "Skromný",
    description: "Spokojí se s nízkým platem.",
    salary: { zlato: 1 },
  },
  studious: {
    label: "Učenlivý",
    description: "Zkušenost získává dvakrát rychleji.",
    experienceRate: 2,
  },
};

// Stupně zkušenosti podle počtu zadaných staveb a sleva z ceny dalších
export const STEWARD_RANKS = [
  { from: 0, label: "nováček", costDiscount: 0 },
  { from: 15, label: "zkušený", costDiscount: 0.03 },
  { from: 50, label: "ostřílený", costDiscount: 0.06 },
  { from: 120, label: "mistr", costDiscount: 0.1 },
];

export const STEWARD_NAMES = [
  "Marcus Tullius",
  "Gaius Porcius",
  "Lucius Annius",
  "Quintus Fabius",
  "Titus Livius",
  "Publius Decius",
  "Aulus Gellius",
  "Gnaeus Flavius",
  "Sextus Pompeius",
  "Decimus Brutus",
  "Servius Sulpicius",
  "Spurius Cassius",
  "Appius Claudius",
  "Manius Curius",
];
