export type ResourceKey = "jidlo" | "drevo" | "kamen" | "zelezo" | "stribro" | "zlato" | "vliv";
export type Age = "Osada" | "Vesnice" | "Město" | "Provincie" | "Říše";
export type PlayerAge = "Tribun" | "Prétor" | "Konzul" | "Prokonzul" | "Imperátor";
export type GridId = "main" | "city";
export type Resources = Record<ResourceKey, number>;
export type ProductionMultipliers = Record<ResourceKey, number>;

export const AGE_ORDER: Age[] = ["Osada", "Vesnice", "Město", "Provincie", "Říše"];
export const PLAYER_AGE_ORDER: PlayerAge[] = ["Tribun", "Prétor", "Konzul", "Prokonzul", "Imperátor"];

export const PLAYER_AGE_TO_AGE: Record<PlayerAge, Age> = {
  "Tribun": "Osada",
  "Prétor": "Vesnice",
  "Konzul": "Město",
  "Prokonzul": "Provincie",
  "Imperátor": "Říše",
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

export function playerLowerAge(age: PlayerAge): PlayerAge | null {
  const idx = PLAYER_AGE_ORDER.indexOf(age);
  return idx > 0 ? PLAYER_AGE_ORDER[idx - 1] : null;
}

export interface Population {
  otroci: number;
  plebejci: number;
  patricijove: number;
}

export interface SettlementBuilding {
  id: string;
  buildingKey: string;
  level: number;
  gridPosition?: number;
  gridId?: GridId;
  paused?: boolean;
}

export interface Construction {
  id: string;
  settlementId: string;
  buildingKey: string;
  buildingInstanceId?: string;
  type: "build" | "upgrade";
  startedAt: string;
  duration: number;
  gridPosition?: number;
  gridId?: GridId;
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
  selectedSettlementId: string | null;
  createdAt: string;
  lastSavedAt: string;
}
