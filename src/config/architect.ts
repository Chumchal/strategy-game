import { STEWARD } from "@/config/steward";
import type { ArchitectSpecialtyId, ResourceAmounts } from "@/core/types/game";

// Architekt je dražší než běžný správce
const COST_RATIO = 1.5;

function scale(amounts: ResourceAmounts): ResourceAmounts {
  return Object.fromEntries(
    Object.entries(amounts).map(([key, amount]) => [key, Math.round(amount * COST_RATIO)])
  );
}

export const ARCHITECT = {
  // Nejnižší úroveň funkční radnice, od které lze architekta najmout
  townHallLevel: 3,
  hireCost: scale(STEWARD.hireCost),
  // Plat za herní minutu
  salary: scale(STEWARD.salary),
  // Sleva z ceny a doby staveb v sídle, kde právě pracuje
  costDiscount: 0.1,
  timeDiscount: 0.25,
  rebuild: {
    // Herní sekundy mezi přesuny dvou budov a cena jednoho přesunu
    secondsPerMove: 30,
    cost: { stribro: 10 } as ResourceAmounts,
  },
  // Z kolika kandidátů se při najímání vybírá
  candidates: 3,
  maxPlans: 3,
  maxPlanNameLength: 30,
};

// Odchylky od výchozích hodnot; co odbornost neuvádí, platí podle ARCHITECT
export interface ArchitectSpecialtyConfig {
  label: string;
  description: string;
  costDiscount?: number;
  timeDiscount?: number;
  salary?: ResourceAmounts;
  // Násobič doby cesty mezi sídly
  travelTime?: number;
  // Násobič ceny přesunu budovy i doby mezi přesuny
  rebuildEffort?: number;
}

export const ARCHITECT_SPECIALTIES: Record<ArchitectSpecialtyId, ArchitectSpecialtyConfig> = {
  builder: {
    label: "Stavitel",
    description: "Staví velmi rychle, na ceně ale tolik neušetří.",
    timeDiscount: 0.35,
    costDiscount: 0.05,
  },
  economist: {
    label: "Hospodář",
    description: "Ušetří víc surovin, stavby ale zrychlí jen málo.",
    costDiscount: 0.15,
    timeDiscount: 0.1,
  },
  urbanist: {
    label: "Urbanista",
    description: "Přestavuje dvakrát rychleji a za polovinu, chce ale vyšší plat.",
    rebuildEffort: 0.5,
    salary: { zlato: 4 },
  },
  traveler: {
    label: "Cestovatel",
    description: "Mezi sídly cestuje dvakrát rychleji, na ceně ale tolik neušetří.",
    travelTime: 0.5,
    costDiscount: 0.05,
  },
};

export const ARCHITECT_NAMES = [
  "Vitruvius Pollio",
  "Apollodorus z Damašku",
  "Gaius Rabirius",
  "Marcus Cossutius",
  "Hermodorus ze Salamíny",
  "Lucius Cornelius",
  "Gaius Mucius",
  "Valerius z Ostie",
];

// Nejvyšší součet slev architekta a správce; cena musí zůstat nad náhradou za demolici (50 %)
export const MAX_BUILD_DISCOUNT = { cost: 0.3, time: 0.5 };
