import type { TerrainKey } from "@/config/map";

export type ResourceKey = "jidlo" | "drevo" | "kamen" | "zelezo" | "stribro" | "zlato" | "vliv";
export type Age = "Osada" | "Vesnice" | "Město" | "Provincie" | "Říše";
export type PlayerAge = "Tribun" | "Prétor" | "Konzul" | "Prokonzul" | "Imperátor";
export type GridId = "main" | "city";
export type Resources = Record<ResourceKey, number>;
export type ResourceAmounts = Partial<Resources>;
export type ProductionMultipliers = Record<ResourceKey, number>;

export const RESOURCE_KEYS: ResourceKey[] = [
  "jidlo",
  "drevo",
  "kamen",
  "zelezo",
  "stribro",
  "zlato",
  "vliv",
];

export const AGE_ORDER: Age[] = ["Osada", "Vesnice", "Město", "Provincie", "Říše"];
export const PLAYER_AGE_ORDER: PlayerAge[] = [
  "Tribun",
  "Prétor",
  "Konzul",
  "Prokonzul",
  "Imperátor",
];

export const PLAYER_AGE_TO_AGE: Record<PlayerAge, Age> = {
  Tribun: "Osada",
  Prétor: "Vesnice",
  Konzul: "Město",
  Prokonzul: "Provincie",
  Imperátor: "Říše",
};

export function lowerAge(age: Age): Age | null {
  const idx = AGE_ORDER.indexOf(age);
  return idx > 0 ? AGE_ORDER[idx - 1] : null;
}

export function nextAge(age: Age): Age | null {
  const idx = AGE_ORDER.indexOf(age);
  return idx < AGE_ORDER.length - 1 ? AGE_ORDER[idx + 1] : null;
}

export function playerNextAge(age: PlayerAge): PlayerAge | null {
  const idx = PLAYER_AGE_ORDER.indexOf(age);
  return idx < PLAYER_AGE_ORDER.length - 1 ? PLAYER_AGE_ORDER[idx + 1] : null;
}

export interface Population {
  otroci: number;
  plebejci: number;
  patricijove: number;
}

export type PopulationClass = keyof Population;

// ---- Vojsko ----

export const UNIT_KEYS = [
  "strazci",
  "auxilia",
  "lucistnici",
  "legionari",
  "jezdci",
  "pretoriani",
] as const;
export type UnitKey = (typeof UNIT_KEYS)[number];
export type Army = Record<UnitKey, number>;

export type ThreatKind = "bandits" | "barbarians" | "revolt";

// Ohlášený útok na sídlo; čas běží v herních sekundách (násobí se rychlostí hry)
export interface Threat {
  kind: ThreatKind;
  strength: number;
  secondsLeft: number;
  // Délka varování, pro ukazatel průběhu
  warningSeconds: number;
  // Tábor banditů, ze kterého útok vyšel
  campId?: string;
}

export type ExpeditionId = "hunt" | "merchant" | "caravan" | "campaign" | "fortress";

// Akce oddílu proti táborům banditů: útok, průzkum tábora jezdci, průzkum okolí sídla
export type CampMissionKind = "raid" | "recon" | "survey";

// Oddíl vyslaný z sídla k táboru nebo na průzkum okolí; jednotky nebrání sídlo
export interface CampMission {
  kind: CampMissionKind;
  // Cílový tábor; u průzkumu okolí chybí
  campId?: string;
  // Cílové pole, pro kreslení cesty i po zániku tábora
  target?: HexCoord;
  units: Army;
  secondsLeft: number;
  duration: number;
  // Oddíl už dorazil k cíli a akci vyhodnotil; teď se vrací
  resolved?: boolean;
}

// Tábor banditů na mapě, odkud vycházejí útoky na okolní sídla
export interface BanditCamp {
  id: string;
  position: HexCoord;
  // Skutečná síla; hráč ji zná jen z průzkumu jezdců
  strength: number;
  // Nejvyšší síla, ke které tábor časem doroste
  maxStrength: number;
  // Uloupené suroviny, které vrátí zničení tábora
  loot: ResourceAmounts;
  // Skrytý tábor se na mapě nekreslí, dokud ho neodhalí průzkum nebo útok
  hidden: boolean;
  // Síla zjištěná jezdci a kdy (ISO čas)
  scouted?: { strength: number; at: string };
  // Jméno vůdce, u doupěte vůdce banditů
  leader?: string;
}

// Co sídlo trápí kvůli táborům v okolí; počítá vojenská smyčka
export interface Harassment {
  // Tábory v dosahu obtěžování, i skryté
  camps: number;
  // Id vici sídla, které leží těsně u tábora
  vici: string[];
}

// Oddíl vyslaný na výpravu; jednotky zůstávají v army, ale nebrání sídlo
export interface Expedition {
  id: ExpeditionId;
  units: Army;
  secondsLeft: number;
  duration: number;
}

// Posádka vyslaná do jiného sídla; jednotky zůstávají v army domovského sídla
export interface Garrison {
  id: string;
  hostId: string;
  units: Army;
  // Herní sekundy cesty tam (nebo zpět, když returning)
  travelLeft: number;
  // Délka celé cesty pro polohu na mapě; ve starších uloženích chybí
  travelTotal?: number;
  returning: boolean;
  // Posily na cestě k posádce s tímto id; po příchodu se k ní připojí
  reinforces?: string;
}

// Vojenský stav sídla
export type LegateSpecialtyId = "defender" | "conqueror" | "organizer" | "guardian";

// Činnosti, které legát umí řídit za hráče
export type LegateActivity = "patrol" | "mobilize" | "raid";
export type LegateOrders = Record<LegateActivity, boolean>;

// Jediný vojenský velitel říše; je uložený u sídla, ke kterému je přidělený
export interface Legate {
  name: string;
  specialty: LegateSpecialtyId;
  // Body za vítězství, u kterých byl; určují hodnost
  victories: number;
  // Herní sekundy do příjezdu, 0 = je na místě
  secondsLeft: number;
  // Odkud vyrazil a kolik herních sekund cesta trvá celkem; má smysl jen během cesty
  travelFrom?: HexCoord;
  travelTotal?: number;
  // Herní sekundy do uzdravení
  injuredFor: number;
  // Oddíl sídla, který právě vede
  leading?: "expedition" | "mission";
  // Zda ho má kdo platit a jmenovat (zlato a Kůrie); každou sekundu nastavuje vojenská smyčka
  ready: boolean;
  // Činnosti, které má řídit sám
  orders: LegateOrders;
}

export interface SettlementMilitary {
  // Jednotky, které sídlo má; počítají se odděleně od obyvatel
  army: Army;
  // Rozpracovaný nábor podle jednotky (0–1)
  recruitProgress: Partial<Record<UnitKey, number>>;
  // Jednotky, jejichž nábor hráč pozastavil; ve starších uloženích chybí
  recruitPaused?: Partial<Record<UnitKey, boolean>>;
  // Skutečně mobilizovaný podíl plebejců sídla (0–1); ve starších uloženích chybí
  mobilization?: number;
  // Hráčem zvolená úroveň mobilizace, ke které se skutečný podíl postupně blíží; chybí = beze změny
  mobilizationTarget?: number;
  // Rozpracovaná dezerce kvůli nevyplacenému žoldu
  desertProgress: number;
  // Bezpečnost sídla 0–100
  security: number;
  // Herní sekundy do ohlášení dalšího útoku; null = ještě nenaplánováno
  nextThreatIn: number | null;
  // Počet útoků, které sídlo zažilo; první útok je slabší
  attacks: number;
  threat?: Threat;
  // Podíl jednotek doma, které hlídkují v okolí (0–1)
  patrolShare: number;
  expedition?: Expedition;
  // Oddíl u tábora banditů nebo na průzkumu okolí; ve starších uloženích chybí
  mission?: CampMission;
  // Obtěžování tábory v okolí; ve starších uloženích chybí
  harassment?: Harassment;
  // Legát přidělený k sídlu; v celé říši nejvýš jeden
  legate?: Legate;
  // Herní sekundy, než lze výpravu daného druhu zopakovat
  expeditionCooldowns: Partial<Record<ExpeditionId, number>>;
  // Posádky sídla v jiných sídlech, do každého nejvýš jedna
  garrisons: Garrison[];
  // Jediná posádka ze starších uložení; normalizace ji převede do `garrisons`
  garrison?: Omit<Garrison, "id">;
  // Herní sekundy, po které otroci strádají; záporná hodnota = klid po povstání
  revoltPressure: number;
  // Zbývající herní sekundy oslav triumfu a do možnosti dalšího
  triumphSeconds: number;
  triumphCooldown: number;
}

// Vojenské statistiky celé hry
export interface MilitaryStats {
  battlesWon: number;
  battlesLost: number;
  // Úspěšné výpravy
  expeditionsDone: number;
  // Zničené tábory banditů a dopadení vůdci; ve starších uloženích chybí
  campsDestroyed?: number;
  leadersDefeated?: number;
  barbariansRepelled: number;
  revoltsSuppressed: number;
  // Body slávy k utracení za triumf
  gloria: number;
  triumphs: number;
}

export interface SettlementBuilding {
  id: string;
  buildingKey: string;
  level: number;
  gridPosition?: number;
  gridId?: GridId;
  paused?: boolean;
  // Poškozená útokem: nevyrábí a neplní potřeby, dokud ji hráč neopraví
  damaged?: boolean;
}

export interface Construction {
  id: string;
  settlementId: string;
  buildingKey: string;
  buildingInstanceId?: string;
  // Oprava (`repair`) se týká postavené budovy poškozené útokem
  type: "build" | "upgrade" | "repair";
  startedAt: string;
  duration: number;
  gridPosition?: number;
  gridId?: GridId;
}

// ---- Správa měst ----

export type CityFocusId = "trade" | "craft" | "administration";

// Zvolené zaměření města; secondsLeft = herní sekundy do možnosti změny
export interface CityFocus {
  id: CityFocusId;
  secondsLeft: number;
}

// Dočasný účinek městské události; čas běží v herních sekundách
export interface SettlementEffect {
  label: string;
  secondsLeft: number;
  // Změna produkce surovin jako podíl (−0.15 = −15 %)
  production?: Partial<Record<ResourceKey, number>>;
  // Body přičtené k cílové spokojenosti všech tříd
  satisfaction?: number;
}

export type StewardTraitId = "thrifty" | "diligent" | "popular" | "modest" | "studious";

// Správce, který za hráče staví v jednom podsídle z přidělených surovin
export interface Steward {
  // Přidělené suroviny, které ještě neprostavěl
  budget: Resources;
  // Zda vylepšuje postavené budovy a zda staví nové
  upgrade: boolean;
  build: boolean;
  paused: boolean;
  hiredAt: string;
  // Jméno, povaha a zkušenost; u správců ze starších verzí chybí
  name?: string;
  trait?: StewardTraitId;
  experience?: number;
  // Poslední stavba, kterou zadal; dokud běží, další nezačne
  constructionId?: string;
  // Zda na stavby čerpá i z pokladny; ve starších uloženích chybí
  autoDraw?: boolean;
  // Nejvyšší podíl zásoby (0–1), který smí na jednu stavbu odčerpat; chybějící = výchozí
  drawShares?: Partial<Record<ResourceKey, number>>;
  // Zda hráč už dostal zprávu o vyčerpaném přídělu
  reported?: boolean;
}

// Budova v mřížce bez ohledu na sídlo a úroveň; tak je popsané rozložení města
export type PlacedBuilding = Pick<SettlementBuilding, "buildingKey" | "gridPosition" | "gridId">;

// Rozložení města, které si hráč uložil jako vzor pro architekta
export interface CityPlan {
  id: string;
  name: string;
  buildings: PlacedBuilding[];
}

export type ArchitectSpecialtyId = "builder" | "economist" | "urbanist" | "traveler";

// Jediný architekt říše; pracuje v sídle, ke kterému je přidělený
export interface Architect {
  settlementId: string;
  // Jméno a odbornost; u architektů ze starších verzí chybí
  name?: string;
  specialty?: ArchitectSpecialtyId;
  // Herní sekundy do příjezdu, 0 = je na místě
  secondsLeft: number;
  // Odkud vyrazil a kolik herních sekund cesta trvá celkem; má smysl jen během cesty
  travelFrom?: HexCoord;
  travelTotal?: number;
  // Uložený plán, podle kterého staví; chybí = sídlo s nejvyšší radnicí
  planId?: string;
  // Zda přesouvá postavené budovy a za kolik herních sekund smí další
  rebuild: boolean;
  nextMoveIn: number;
  // Zda hráč už dostal zprávu o dokončené přestavbě
  rebuildReported?: boolean;
}

export type CityEventId =
  "fire" | "senator" | "guilds" | "plague" | "merchants" | "gladiators" | "bread" | "benefactor";

// Událost, která čeká na rozhodnutí hráče; čas běží v herních sekundách
export interface ActiveCityEvent {
  id: CityEventId;
  settlementId: string;
  secondsLeft: number;
}

export interface Settlement {
  id: string;
  name: string;
  age: Age;
  population: Population;
  productionMultipliers: ProductionMultipliers;
  parentId: string | null;
  foundedAt: string;
  buildings: SettlementBuilding[];
  // Spokojenost tříd v rozsahu 0–100
  satisfaction: Population;
  // Lidé, kteří kvůli nespokojenosti odešli a mohou se vrátit
  departed: Population;
  // Zda hráč už dostal zprávu o probíhajících nepokojích
  unrestReported: boolean;
  military: SettlementMilitary;
  // Malé závislé osady na mapě; chybí, dokud sídlo žádnou nezaložilo
  vici?: Vicus[];
  // Zaměření zvolené v radnici; ve starších uloženích chybí
  focus?: CityFocus;
  // Dočasné účinky městských událostí; ve starších uloženích chybí
  effects?: SettlementEffect[];
  // Správce podsídla; chybí, dokud ho hráč nenajme
  steward?: Steward;
}

export interface QuestProgress {
  questId: string;
  status: "locked" | "active" | "completed";
}

export interface MessageConfig {
  title: string;
  text: string;
  image?: string;
  video?: string;
  autoOpen?: boolean; // výchozí: true — dialog se otevře automaticky při přidání zprávy
}

export interface GameMessage {
  id: string;
  title: string;
  text: string;
  image?: string;
  video?: string;
  read: boolean;
  autoOpen: boolean;
  createdAt: string;
}

// Rozehraná partie minihry; odměnu lze vyzvednout jen jednou a jen se shodným id
export interface MinigameSession {
  id: string;
  gameId: string;
  settlementId: string;
  stake: number;
  startedAt: string;
}

// Stav miniher uložený s hrou: kdy se která hra naposledy začala hrát a aktuální partie
export interface MinigamesState {
  lastPlayedAt: Partial<Record<string, string>>;
  session?: MinigameSession;
}

// ---- Mapa ----

// Osové souřadnice šestiúhelníkového pole; střed mapy je 0,0
export interface HexCoord {
  q: number;
  r: number;
}

// Cesta mezi dvěma sídly
export interface MapRoad {
  id: string;
  fromId: string;
  toId: string;
  // Pole trasy včetně obou sídel
  path: HexCoord[];
  // Dokončená úroveň; 0 = nová cesta, která se teprve staví
  level: number;
  // Probíhající stavba nebo vylepšení, doba v sekundách reálného času
  construction?: { targetLevel: number; startedAt: string; duration: number };
}

// Malá osada závislá na sídle, která zvyšuje produkci jedné suroviny
export interface Vicus {
  id: string;
  position: HexCoord;
  // Terén pole určuje druh vicu a zvyšovanou surovinu
  terrain: TerrainKey;
  // Zda stojí na bohatém nalezišti
  rich: boolean;
  // Dokončená úroveň; 0 = nový vicus, který se teprve staví
  level: number;
  // Probíhající stavba nebo vylepšení, doba v sekundách reálného času
  construction?: { targetLevel: number; startedAt: string; duration: number };
}

// Mapa říše; terén se neukládá, počítá se ze seedu
export interface MapState {
  seed: number;
  // Polohy sídel podle jejich id
  positions: Record<string, HexCoord>;
  roads: MapRoad[];
}

// Průzkum polí mapy; zvědové jsou venku nejvýš jedni
export interface ExplorationState {
  // Klíče prozkoumaných polí (hexKey)
  explored: string[];
  // Zvědové na cestě, doba v sekundách reálného času
  party?: { position: HexCoord; startedAt: string; duration: number };
}

export interface GameState {
  playerName: string;
  age: PlayerAge;
  resources: Resources;
  settlements: Settlement[];
  constructions: Construction[];
  quests: QuestProgress[];
  messages?: GameMessage[];
  debt?: number;
  tradeAgreements?: Partial<Record<ResourceKey, number>>;
  // Počet jednorázových nákupů a prodejů na tržišti; ve starších uloženích chybí
  tradesDone?: number;
  minigames?: MinigamesState;
  militaryStats?: MilitaryStats;
  // Ve starších uloženích chybí, doplní ji normalizace
  map?: MapState;
  // Průzkum mapy; ve starších uloženích chybí. Není v `map`, aby neměnil její referenci
  exploration?: ExplorationState;
  // Herní sekundy do dalšího barbarského nájezdu; null = žádné sídlo ještě není ohrožené
  nextBarbariansIn?: number | null;
  // Tábory banditů na mapě; ve starších uloženích chybí
  banditCamps?: BanditCamp[];
  // Herní sekundy do vzniku dalšího tábora banditů; chybí = ještě nenaplánováno
  nextCampIn?: number;
  // Městská událost čekající na rozhodnutí; nejvýš jedna v celé hře
  cityEvent?: ActiveCityEvent;
  // Herní sekundy do další městské události; chybí = nenaplánováno
  nextCityEventIn?: number;
  // Předchozí událost, aby nepřišla dvakrát po sobě
  lastCityEventId?: CityEventId;
  // Architekt říše; chybí, dokud ho hráč nenajme
  architect?: Architect;
  // Počet dosud najatých architektů; určuje další kandidáty
  architectsHired?: number;
  // Počet dosud najatých legátů; určuje další kandidáty
  legatesHired?: number;
  // Uložená rozložení měst
  cityPlans?: CityPlan[];
  // Počet dosud najatých správců; určuje další kandidáty
  stewardsHired?: number;
  // Zda hráč už dostal zprávu o nevyplaceném žoldu
  unpaidReported?: boolean;
  selectedSettlementId: string | null;
  createdAt: string;
  lastSavedAt: string;
}
