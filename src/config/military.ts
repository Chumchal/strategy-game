import type {
  Age,
  ExpeditionId,
  Population,
  ResourceAmounts,
  ThreatKind,
  UnitKey,
} from "@/core/types/game";
import type { AttackLevel } from "@/core/types/settings";

export interface UnitConfig {
  label: string;
  // Latinský název a krátký popis do nápovědy
  latin: string;
  description: string;
  minAge: Age;
  // Bojová síla jedné jednotky
  strength: number;
  // Spotřeba jídla za sekundu
  food: number;
  // Žold za minutu
  upkeep: ResourceAmounts;
  // Cena naverbování jedné jednotky
  recruitCost: ResourceAmounts;
  // Herní sekundy na naverbování jedné jednotky
  recruitSeconds: number;
  // Násobič síly při obraně, když sídlo má funkční hradby nebo palisádu
  wallMultiplier?: number;
  // Násobič síly při potlačování povstání
  revoltMultiplier?: number;
}

export const UNITS: Record<UnitKey, UnitConfig> = {
  strazci: {
    label: "Strážci",
    latin: "custodes",
    description: "Místní stráž. Levná, ale slabá; na výpravy stačí jen proti banditům.",
    minAge: "Vesnice",
    strength: 1,
    food: 0.1,
    upkeep: {},
    recruitCost: { jidlo: 10, drevo: 5 },
    recruitSeconds: 20,
  },
  auxilia: {
    label: "Pomocná pěchota",
    latin: "auxilia",
    description: "Spojenečtí vojáci bez římského občanství, univerzální pěchota.",
    minAge: "Město",
    strength: 2,
    food: 0.15,
    upkeep: { stribro: 0.3 },
    recruitCost: { jidlo: 15, zelezo: 3 },
    recruitSeconds: 25,
  },
  lucistnici: {
    label: "Lučištníci",
    latin: "sagittarii",
    description: "Střelci; za hradbami nebo palisádou bojují o polovinu lépe.",
    minAge: "Město",
    strength: 2,
    food: 0.15,
    upkeep: { stribro: 0.3 },
    recruitCost: { jidlo: 15, drevo: 10 },
    recruitSeconds: 25,
    wallMultiplier: 1.5,
  },
  legionari: {
    label: "Legionáři",
    latin: "legionarii",
    description: "Jádro římské armády, těžká a disciplinovaná pěchota.",
    minAge: "Provincie",
    strength: 5,
    food: 0.2,
    upkeep: { stribro: 1 },
    recruitCost: { jidlo: 25, zelezo: 8, stribro: 2 },
    recruitSeconds: 40,
  },
  jezdci: {
    label: "Jezdci",
    latin: "equites",
    description: "Rychlá jízda pro hlídky a výpravy.",
    minAge: "Provincie",
    strength: 4,
    food: 0.3,
    upkeep: { stribro: 1.5 },
    recruitCost: { jidlo: 30, zelezo: 5, stribro: 3 },
    recruitSeconds: 45,
  },
  pretoriani: {
    label: "Pretoriáni",
    latin: "praetoriani",
    description: "Císařská garda placená zlatem. Povstání potlačuje s dvojnásobnou silou.",
    minAge: "Říše",
    strength: 8,
    food: 0.25,
    upkeep: { zlato: 0.5 },
    recruitCost: { jidlo: 30, zelezo: 10, zlato: 2 },
    recruitSeconds: 60,
    revoltMultiplier: 2,
  },
};

export interface ThreatConfig {
  label: string;
  // Popis odpočtu v pruhu, např. "útočí za"
  arrivalLabel: string;
  minAge: Age;
  // Herní sekundy od dosažení minAge do prvního útoku (u povstání jak dlouho otroci strádají)
  firstDelay: number;
  // Rozpětí herních sekund mezi útoky (u povstání klid po jeho skončení)
  interval: [number, number];
  // Délka varování před útokem v herních sekundách
  warningSeconds: number;
  // Základní síla útoku podle věku sídla
  baseStrength: Partial<Record<Age, number>>;
  // Síla přidaná za každého obyvatele sídla (u povstání za každého otroka)
  strengthPerPerson: number;
  // Rozptyl síly útoku (násobič min–max)
  randomness: [number, number];
  // Násobič síly prvního útoku
  firstAttackMultiplier: number;
  // Kořist za vítězství: množství za bod síly útočníků
  lootPerStrength: ResourceAmounts;
  // Kořist ve stříbře až od tohoto věku
  silverLootFromAge: Age;
  // Zajatí otroci za bod síly poražených útočníků
  captivesPerStrength: number;
  // Body slávy za bod síly poražených útočníků
  gloriaPerStrength: number;
  // Násobič ztráty surovin při porážce
  plunderMultiplier: number;
  // Počet budov poškozených při porážce
  damagedBuildings: number;
  // Zda proti útoku pomáhají hradby a obranné bonusy budov
  wallsHelp: boolean;
}

export const THREATS: Record<ThreatKind, ThreatConfig> = {
  bandits: {
    label: "Bandité",
    arrivalLabel: "útočí za",
    minAge: "Vesnice",
    firstDelay: 1200,
    interval: [1800, 2700],
    warningSeconds: 180,
    baseStrength: { Vesnice: 8, Město: 25, Provincie: 60, Říše: 120 },
    strengthPerPerson: 0.05,
    randomness: [0.7, 1.3],
    firstAttackMultiplier: 0.5,
    lootPerStrength: { jidlo: 5, drevo: 3, stribro: 0.2 },
    silverLootFromAge: "Město",
    captivesPerStrength: 0,
    gloriaPerStrength: 0.1,
    plunderMultiplier: 1,
    damagedBuildings: 1,
    wallsHelp: true,
  },
  barbarians: {
    label: "Barbaři",
    arrivalLabel: "útočí za",
    minAge: "Provincie",
    firstDelay: 1800,
    interval: [3600, 5400],
    warningSeconds: 300,
    baseStrength: { Provincie: 200, Říše: 380 },
    strengthPerPerson: 0.15,
    randomness: [0.7, 1.2],
    firstAttackMultiplier: 0.6,
    lootPerStrength: { jidlo: 4, zelezo: 2, zlato: 0.1 },
    silverLootFromAge: "Provincie",
    captivesPerStrength: 0.05,
    gloriaPerStrength: 0.12,
    plunderMultiplier: 1.5,
    damagedBuildings: 1,
    wallsHelp: true,
  },
  revolt: {
    label: "Povstání otroků",
    arrivalLabel: "vypukne za",
    minAge: "Říše",
    firstDelay: 300,
    interval: [1200, 1200],
    warningSeconds: 180,
    baseStrength: {},
    strengthPerPerson: 0.3,
    randomness: [0.8, 1.2],
    firstAttackMultiplier: 1,
    lootPerStrength: {},
    silverLootFromAge: "Říše",
    captivesPerStrength: 0,
    gloriaPerStrength: 0,
    plunderMultiplier: 0.5,
    damagedBuildings: 2,
    wallsHelp: false,
  },
};

export const REVOLT = {
  // Pod touto spokojeností otroci strádají a hrozí povstání
  satisfactionBelow: 25,
  // Povstání hrozí až od tohoto počtu otroků
  minSlaves: 20,
  // O kolik stoupne spokojenost otroků po potlačeném povstání
  suppressedSatisfactionBonus: 10,
  // Podíl otroků, kteří po úspěšném povstání utečou
  fleeingShare: 0.2,
};

export const BATTLE = {
  // Ztráty vítěze: při těsném vítězství max, s převahou klesají až k min
  winLossMax: 0.25,
  winLossMin: 0.05,
  // O kolik ztráty klesnou za každý násobek převahy nad 1
  winLossPerRatio: 0.2,
  // Ztráty poraženého: min + náhoda × spread
  defeatLossMin: 0.3,
  defeatLossSpread: 0.2,
  // Ztráta surovin při porážce: base + extra × (1 − poměr sil)
  resourceLossBase: 0.05,
  resourceLossExtra: 0.1,
  // Suroviny, o které sídlo při porážce přijde
  plunderedResources: ["jidlo", "drevo", "kamen"] as const,
  // Od tohoto věku přijde sídlo i o stříbro
  plunderSilverFromAge: "Provincie" as Age,
  // Pokles spokojenosti všech tříd při porážce
  satisfactionPenalty: 15,
  // Cena opravy poškozené budovy jako podíl ceny její aktuální úrovně
  repairCostRatio: 0.25,
  // Doba opravy jako podíl doby stavby její aktuální úrovně
  repairTimeRatio: 0.5,
};

export const SECURITY = {
  // Bezpečnost sídel, která ještě nejsou ohrožená
  safeValue: 100,
  // Bezpečnost při obraně rovné očekávanému útoku
  atEqualStrength: 70,
  // Body, o které se bezpečnost za sekundu přiblíží k cíli
  changePerSecond: 0.5,
};

export const UPKEEP = {
  // Podíl jednotek, který za minutu dezertuje, když chybí žold
  desertionPerMinute: 0.02,
};

export interface ExpeditionConfig {
  label: string;
  description: string;
  minAge: Age;
  // Sídlo musí mít tuto budovu
  requiresBuilding?: string;
  // Herní sekundy na cestě
  duration: number;
  // Síla, kterou oddíl potřebuje; skutečná obtížnost kolísá o ±20 %
  difficulty: number;
  // Odměna za úspěch
  reward: ResourceAmounts;
  // Z těchto odměn se při úspěchu vylosuje jedna navíc
  randomReward?: ResourceAmounts[];
  // Zajatci, kteří se usadí v sídle
  population?: Partial<Population>;
  // Body slávy za úspěch
  gloria: number;
  // Herní sekundy, než lze výpravu zopakovat; počítá se od odchodu
  cooldown: number;
}

export const EXPEDITIONS: Record<ExpeditionId, ExpeditionConfig> = {
  hunt: {
    label: "Velký lov",
    description:
      "Vyšli strážce do hlubokých lesů pro zvěřinu. Cestou přibalí i trochu dřeva, kamene nebo železa.",
    minAge: "Vesnice",
    duration: 120,
    difficulty: 4,
    reward: { jidlo: 800 },
    randomReward: [{ drevo: 200 }, { kamen: 100 }, { zelezo: 40 }],
    gloria: 0,
    cooldown: 300,
  },
  merchant: {
    label: "Doprovod kupce",
    description:
      "Doveď potulného kupce bezpečně přes území banditů. Odvděčí se stříbrem a železem.",
    minAge: "Vesnice",
    requiresBuilding: "trznice",
    duration: 240,
    difficulty: 8,
    reward: { stribro: 30, zelezo: 60, vliv: 20 },
    gloria: 1,
    cooldown: 600,
  },
  caravan: {
    label: "Doprovod karavany",
    description: "Ochraň kupce na cestě do sousedního města. Platí stříbrem i zlatem.",
    minAge: "Město",
    requiresBuilding: "trznice",
    duration: 300,
    difficulty: 25,
    reward: { stribro: 40, zlato: 8 },
    gloria: 3,
    cooldown: 900,
  },
  campaign: {
    label: "Tažení za hranice",
    description: "Výprava proti barbarským kmenům. Přivede zajatce a kořist.",
    minAge: "Provincie",
    duration: 480,
    difficulty: 70,
    reward: { zelezo: 400, zlato: 30, vliv: 50 },
    population: { otroci: 8 },
    gloria: 8,
    cooldown: 1200,
  },
  fortress: {
    label: "Dobytí pevnosti",
    description: "Oblehni nepřátelskou pevnost. Těžký úkol pro legie, velká sláva.",
    minAge: "Říše",
    duration: 720,
    difficulty: 180,
    reward: { zlato: 150, vliv: 300 },
    gloria: 20,
    cooldown: 1800,
  },
};

export const EXPEDITION = {
  // Rozptyl obtížnosti při vyhodnocení
  randomness: [0.8, 1.2] as [number, number],
  // Výprava je kratší, když jezdci tvoří aspoň tuto část oddílu
  cavalryShare: 0.5,
  cavalryDurationMultiplier: 0.7,
};

export interface AttackLevelConfig {
  label: string;
  description: string;
  // Násobič tempa odpočtů útoků banditů a barbarů i vzniku a růstu táborů; 0 = nové útoky nevznikají
  frequency: number;
  // Násobič síly útoků banditů a barbarů
  strength: number;
}

// Úrovně útoků volitelné v nastavení; normální odpovídá základním hodnotám této konfigurace
export const ATTACK_LEVELS: Record<AttackLevel, AttackLevelConfig> = {
  off: {
    label: "Vypnuté",
    description: "Nové útoky banditů, barbarů ani povstání nezačnou; už ohlášené útoky doběhnou.",
    frequency: 0,
    strength: 1,
  },
  low: {
    label: "Omezené",
    description:
      "Útoky přicházejí o polovinu méně často a jsou o 30 % slabší. Tábory banditů vznikají a sílí pomaleji.",
    frequency: 0.5,
    strength: 0.7,
  },
  normal: {
    label: "Normální",
    description: "Útoky přicházejí v běžném tempu a síle.",
    frequency: 1,
    strength: 1,
  },
  high: {
    label: "Zvýšené",
    description:
      "Útoky přicházejí 1,6× častěji a jsou o 35 % silnější. Tábory banditů vznikají a sílí rychleji.",
    frequency: 1.6,
    strength: 1.35,
  },
};

export const CAMPS = {
  // Herní sekundy do vzniku prvního tábora a rozpětí mezi dalšími
  firstDelay: 300,
  interval: [600, 900] as [number, number],
  // Kolik táborů přidá do říše každé ohrožené sídlo podle věku; tábory vznikají kdekoli na území
  perSettlement: { Osada: 0, Vesnice: 1, Město: 1, Provincie: 2, Říše: 2 } as Record<Age, number>,
  // Nejmenší vzdálenost tábora od každého sídla (pole)
  minDistance: 2,
  // Terén, na kterém tábor vzniknout nemůže
  forbiddenTerrain: ["water"] as string[],
  // Útočí tábor nejvýš do této vzdálenosti od sídla; 24 = celé území, útok vždy z nejbližšího
  attackRange: 24,
  // Váha terénu při výběru místa; chybějící terén = 1
  terrainWeight: { forest: 3, hills: 2, mountains: 2 } as Partial<Record<string, number>>,
  // Pravděpodobnost, že nový tábor je skrytý
  hiddenChance: 0.6,
  // Výchozí a nejvyšší síla jako násobek očekávaného útoku na sídlo
  startStrength: 0.6,
  maxStrengthMultiplier: 2,
  // Přírůstek síly za herní minutu jako podíl očekávaného útoku
  growthPerMinute: 0.02,
  // O jakou část síly tábor přijde, když jeho nájezd sídlo odrazí
  defeatStrengthLoss: 0.5,
  // Kořist za zničení tábora navíc k uloupeným surovinám: množství za bod síly
  lootPerStrength: { jidlo: 6, drevo: 4, stribro: 0.3 } as ResourceAmounts,
  // Body slávy za bod síly zničeného tábora
  gloriaPerStrength: 0.15,
};

export const BANDIT_LEADER = {
  // Doupě vůdce může vzniknout, když je některé sídlo aspoň v tomto věku
  minAge: "Město" as Age,
  // Pravděpodobnost, že nový tábor bude doupětem vůdce; od tohoto věku vznikne jisté
  chance: 0.15,
  guaranteedFromAge: "Provincie" as Age,
  strengthMultiplier: 2.5,
  lootMultiplier: 3,
  gloria: 10,
  names: ["Bulla Felix", "Maternus", "Corocotta", "Tacfarinas", "Selurus", "Cleomenes"],
};

// Akce proti táborům: doba je cesta tam a zpět podle mapy
export const CAMP_MISSIONS = {
  // Tábory, na které sídlo dosáhne (pole); 24 = celé území
  range: 24,
  // Rozptyl skutečné síly tábora při útoku
  randomness: [0.8, 1.2] as [number, number],
  // Průzkum tábora: jen jezdci, aspoň tolik
  reconMinCavalry: 2,
  // Průzkum jezdců je rychlejší než pochod
  reconDurationMultiplier: 0.7,
  // Když je tábor silnější než tento násobek průzkumníků, jeden může padnout
  reconRiskRatio: 3,
};

export const SURVEY = {
  // Dosah průzkumu okolí podle věku sídla (pole)
  radiusByAge: { Osada: 0, Vesnice: 2, Město: 3, Provincie: 4, Říše: 5 } as Record<Age, number>,
  minUnits: 3,
  // Herní sekundy na každé pole dosahu (tam i zpět)
  secondsPerRadius: 60,
};

export const HARASSMENT = {
  // Tábor obtěžuje sídla do této vzdálenosti
  range: 3,
  // Snížení cílové bezpečnosti za každý tábor
  securityPenalty: 8,
  // Snížení bezpečnosti cest (0–1) za každý tábor
  roadSafetyPenalty: 0.15,
  // Hlídky tlumí obtěžování nejvýš o tuto část
  patrolDamping: 0.5,
  // Vici do této vzdálenosti od tábora mají nižší bonus
  vicusRange: 1,
  vicusPenalty: 0.5,
};

export const PATROL = {
  // Hlídkující jednotky brání sídlo jen touto částí síly
  defenseShare: 0.5,
  // Kolikrát víc hlídkují jezdci
  cavalryMultiplier: 2,
  // Bezpečné cesty potřebují sílu hlídek rovnou tomuto podílu očekávaného útoku
  powerPerThreat: 0.5,
  // Body bezpečnosti při plně bezpečných cestách
  securityBonus: 15,
  // Lepší kurz obchodu při plně bezpečných cestách
  tradeBonus: 0.15,
};

// Cesty v sídle zkracují výpravy i přesuny posádek
export const ROADS = {
  // Budova, jejíž úrovně se sčítají; pozastavené a poškozené se nepočítají
  buildingKey: "cesta",
  // Zkrácení doby za každou úroveň každé cesty v sídle
  reductionPerLevel: 0.05,
  // Nejvyšší možné zkrácení
  maxReduction: 0.3,
};

// Mobilizace plebejců: brání sídlo, ale chybí v práci
export const MOBILIZATION = {
  // Nabízené úrovně mobilizace jako podíl plebejců sídla
  levels: [0, 0.2, 0.4, 0.6, 0.8],
  // Síla jednoho mobilizovaného plebejce jako podíl síly strážce
  strengthRatio: 0.5,
  // Pokles produkce všech surovin za každý mobilizovaný podíl (1 = 40 % mobilizace, −40 % produkce)
  productionPenaltyRatio: 1,
  // Herní sekundy na mobilizaci 10 % plebejců; vyšší mobilizace tedy trvá déle (80 % = 4 min)
  mobilizeSecondsPer10Percent: 30,
  // Herní sekundy na propuštění 10 % plebejců zpět do práce (80 % = 2 min)
  demobilizeSecondsPer10Percent: 15,
};

export const GARRISON = {
  // Nejvyšší počet posádek, které sídlo může mít naráz venku, podle věku sídla
  maxByAge: { Osada: 0, Vesnice: 1, Město: 3, Provincie: 5, Říše: 7 } as Record<Age, number>,
};

export const TRIUMPH = {
  // Budova, ve které lze triumf slavit
  buildingKey: "arcus",
  gloriaCost: 100,
  cost: { jidlo: 3000, zlato: 200 } as ResourceAmounts,
  reward: { vliv: 1000 } as ResourceAmounts,
  // Spokojenost všech tříd navíc během oslav
  satisfactionBonus: 20,
  // Herní sekundy oslav a do možnosti dalšího triumfu
  duration: 300,
  cooldown: 1800,
};
