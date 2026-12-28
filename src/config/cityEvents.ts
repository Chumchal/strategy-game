import type { Age, CityEventId, ResourceAmounts, ResourceKey } from "@/core/types/game";

// Dočasný účinek volby; produkce je podíl (−0.15 = −15 %), spokojenost body k cílové hodnotě
export interface CityEventEffect {
  label: string;
  // Herní sekundy
  duration: number;
  production?: Partial<Record<ResourceKey, number>>;
  satisfaction?: number;
}

export interface CityEventChoice {
  id: string;
  label: string;
  // Co se po volbě stalo; přijde hráči ve zprávě
  result: string;
  // Bez těchto surovin volbu nelze zvolit
  cost?: ResourceAmounts;
  reward?: ResourceAmounts;
  // Ztráta, která volbě nebrání; odečte se nejvýš to, co hráč má
  penalty?: ResourceAmounts;
  effect?: CityEventEffect;
  // Okamžitá změna spokojenosti všech tříd
  satisfaction?: number;
  // Podíl obyvatel, kteří sídlo opustí; vrátí se, až budou lidé spokojení
  leavingShare?: number;
  // Klíč budovy, která se poškodí
  damages?: string;
}

export interface CityEventConfig {
  title: string;
  text: string;
  // Funkční budovy, bez kterých událost nenastane
  buildings?: string[];
  minPeople?: number;
  minPlebejci?: number;
  // Poslední volba nic nestojí a platí, když hráč nerozhodne včas
  choices: CityEventChoice[];
}

export const CITY_EVENT = {
  minAge: "Město" as Age,
  // Herní sekundy do první události a rozpětí mezi dalšími
  firstDelay: 180,
  interval: [300, 480] as [number, number],
  // Herní sekundy na rozhodnutí
  decisionSeconds: 180,
  // Násobič všech částek podle věku sídla
  scaleByAge: { Osada: 1, Vesnice: 1, Město: 1, Provincie: 2, Říše: 4 } as Record<Age, number>,
};

// Stejná změna produkce všech surovin
function allResources(change: number): Partial<Record<ResourceKey, number>> {
  return {
    jidlo: change,
    drevo: change,
    kamen: change,
    zelezo: change,
    stribro: change,
    zlato: change,
    vliv: change,
  };
}

export const CITY_EVENTS: Record<CityEventId, CityEventConfig> = {
  fire: {
    title: "Požár v insule",
    text: "V horním patře insuly se převrhla lampa a plameny šlehají ze střechy. Kdo je uhasí?",
    buildings: ["insula"],
    choices: [
      {
        id: "firemen",
        label: "Zaplatit hasiče",
        cost: { stribro: 60 },
        result: "Najatí hasiči oheň zdolali dřív, než se rozšířil.",
      },
      {
        id: "citizens",
        label: "Povolat obyvatele",
        effect: { label: "Hašení požáru", duration: 120, production: allResources(-0.15) },
        result: "Lidé nechali práce a s vědry v rukou oheň uhasili.",
      },
      {
        id: "burn",
        label: "Nechat dohořet",
        damages: "insula",
        result: "Insula vyhořela a potřebuje opravu.",
      },
    ],
  },
  senator: {
    title: "Žádost senátora",
    text: "Vlivný senátor shání podporu před volbami. Slibuje, že na tvou štědrost v Římě nezapomene.",
    buildings: ["vila"],
    choices: [
      {
        id: "gold",
        label: "Podpořit ho zlatem",
        cost: { zlato: 40 },
        reward: { vliv: 3000 },
        result: "Senátor volby vyhrál a všude vypráví, komu za to vděčí.",
      },
      {
        id: "grain",
        label: "Poslat obilí jeho voličům",
        cost: { jidlo: 5000 },
        reward: { vliv: 600 },
        result: "Obilí udělalo dobrý dojem, i když senátor doufal ve víc.",
      },
      {
        id: "refuse",
        label: "Odmítnout",
        penalty: { vliv: 300 },
        result: "Uražený senátor o tobě v Římě nemluví hezky.",
      },
    ],
  },
  guilds: {
    title: "Spor cechů",
    text: "Hrnčíři a kováři se přou o dřevěné uhlí. Oba cechy čekají, komu dáš za pravdu.",
    buildings: ["hrncir", "kovarna"],
    choices: [
      {
        id: "potters",
        label: "Dát za pravdu hrnčířům",
        effect: {
          label: "Přednost hrnčířů",
          duration: 300,
          production: { stribro: 0.2, zelezo: -0.2 },
        },
        result: "Hrnčířské pece hoří naplno, kovárny čekají na uhlí.",
      },
      {
        id: "peace",
        label: "Vyjednat smír",
        cost: { vliv: 300 },
        effect: { label: "Smír cechů", duration: 300, production: { stribro: 0.1, zelezo: 0.1 } },
        result: "Cechy se o uhlí rozdělily a obě pracují s chutí.",
      },
      {
        id: "smiths",
        label: "Dát za pravdu kovářům",
        effect: {
          label: "Přednost kovářů",
          duration: 300,
          production: { stribro: -0.2, zelezo: 0.2 },
        },
        result: "Kovárny zvoní od rána do večera, hrnčíři reptají.",
      },
    ],
  },
  plague: {
    title: "Nákaza ve městě",
    text: "V chudých čtvrtích se šíří horečka. Lékaři žádají peníze, sousedé chtějí zavřít brány.",
    minPeople: 200,
    choices: [
      {
        id: "doctors",
        label: "Zaplatit lékaře",
        cost: { stribro: 80 },
        result: "Řečtí lékaři nákazu zastavili a nikdo další neonemocněl.",
      },
      {
        id: "quarantine",
        label: "Vyhlásit karanténu",
        effect: { label: "Karanténa", duration: 180, production: allResources(-0.25) },
        result: "Brány se zavřely a práce vázne, nákaza ale pomalu mizí.",
      },
      {
        id: "wait",
        label: "Vyčkat",
        leavingShare: 0.05,
        satisfaction: -15,
        result: "Lidé ze strachu z nákazy utíkají na venkov.",
      },
    ],
  },
  merchants: {
    title: "Kupci z Východu",
    text: "Na tržiště dorazila karavana s kořením a hedvábím. Kupci shánějí i dřevo na zpáteční cestu.",
    buildings: ["trznice"],
    choices: [
      {
        id: "spices",
        label: "Koupit koření a prodat ho dál",
        cost: { stribro: 150 },
        reward: { zlato: 25 },
        result: "Patricijové se o koření poprali a zaplatili zlatem.",
      },
      {
        id: "wood",
        label: "Prodat jim dřevo",
        cost: { drevo: 3000 },
        reward: { stribro: 80 },
        result: "Kupci zaplatili víc, než dostaneš na tržišti.",
      },
      {
        id: "refuse",
        label: "Nechat je jít",
        result: "Karavana si odpočinula a pokračovala dál.",
      },
    ],
  },
  gladiators: {
    title: "Potulní gladiátoři",
    text: "Před branami táboří skupina gladiátorů a nabízí městu hry. Lid už o ničem jiném nemluví.",
    choices: [
      {
        id: "games",
        label: "Uspořádat hry",
        cost: { stribro: 100, jidlo: 1500 },
        reward: { vliv: 300 },
        effect: { label: "Hry gladiátorů", duration: 300, satisfaction: 15 },
        result: "Město jásalo do noci a tvé jméno znělo z tribun.",
      },
      {
        id: "refuse",
        label: "Poslat je pryč",
        satisfaction: -5,
        result: "Lidé jsou zklamaní, na hry se těšili.",
      },
    ],
  },
  bread: {
    title: "Drahý chléb",
    text: "Pekaři zdražili a před sýpkou se schází nespokojený dav. Plebejci čekají, co uděláš.",
    minPlebejci: 100,
    choices: [
      {
        id: "give",
        label: "Rozdat obilí",
        cost: { jidlo: 6000 },
        reward: { vliv: 300 },
        effect: { label: "Obilí zdarma", duration: 300, satisfaction: 10 },
        result: "Dav se rozešel s plnými koši a provolával ti slávu.",
      },
      {
        id: "ignore",
        label: "Nezasahovat",
        satisfaction: -10,
        result: "Ceny časem klesly, hněv ale v lidech zůstal.",
      },
    ],
  },
  benefactor: {
    title: "Bohatý dobrodinec",
    text: "Bohatý patricij chce městu přispět. Za čestný titul by byl mnohem štědřejší.",
    buildings: ["vila"],
    choices: [
      {
        id: "title",
        label: "Udělit mu titul",
        cost: { vliv: 400 },
        reward: { zlato: 30 },
        result: "Patricij si nechal titul vytesat do mramoru a zaplatil zlatem.",
      },
      {
        id: "gift",
        label: "Přijmout skromný dar",
        reward: { stribro: 60 },
        result: "Patricij poslal měšec stříbra a víc se neukázal.",
      },
    ],
  },
};
