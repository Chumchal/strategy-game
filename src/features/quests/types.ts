import type { ResourceKey, Age, PlayerAge, MessageConfig, UnitKey } from "@/core/types/game";

export type QuestObjective =
  | { type: "build"; buildingKey: string; minLevel: number; count: number }
  | { type: "have_resource"; resource: ResourceKey; amount: number }
  | { type: "pay_resource"; resource: ResourceKey; amount: number }
  | { type: "population"; cls: "otroci" | "plebejci" | "patricijove"; amount: number }
  | { type: "settlements"; age: Age; count: number }
  // Jednotky daného druhu ve všech sídlech
  | { type: "army"; unit: UnitKey; amount: number }
  // Odražené útoky od začátku hry; s kind jen útoky daného druhu
  | { type: "battles_won"; count: number; kind?: "barbarians" }
  // Posádky, které brání jiné sídlo
  | { type: "garrisons"; count: number }
  // Oslavené triumfy
  | { type: "triumphs"; count: number }
  // Úspěšné výpravy od začátku hry
  | { type: "expeditions"; count: number }
  // Zničené tábory banditů od začátku hry
  | { type: "camps_destroyed"; count: number }
  // Dopadení vůdci banditů
  | { type: "leader_defeated"; count: number }
  // Dokončené vici alespoň dané úrovně ve všech sídlech
  | { type: "vici"; minLevel: number; count: number }
  // Nákupy a prodeje na tržišti; obchodní dohody se nepočítají
  | { type: "trades"; count: number }
  // Pole mapy prozkoumaná zvědy
  | { type: "explored"; count: number }
  // Běžící obchodní dohoda na nákup suroviny
  | { type: "purchase_agreement"; resource: ResourceKey }
  // Města se zvoleným zaměřením
  | { type: "city_focus"; count: number }
  // Najatý architekt říše
  | { type: "architect" }
  | { type: "legate" }
  // Spokojenost nejméně spokojené třídy hlavního sídla
  | { type: "satisfaction"; amount: number }
  // Bezpečnost hlavního sídla
  | { type: "security"; amount: number };

export type UnlockCondition =
  | { type: "build"; buildingKey: string; minLevel: number; count?: number }
  | { type: "have_resource"; resource: ResourceKey; amount: number }
  | { type: "population"; cls: "otroci" | "plebejci" | "patricijove"; amount: number }
  | { type: "settlements"; age: Age; count: number };

export interface QuestConfig {
  id: string;
  age: PlayerAge;
  title: string;
  description: string;
  unlockCondition?: UnlockCondition[];
  objectives: QuestObjective[];
  reward: Partial<Record<ResourceKey, number>>;
  unlockDelay?: number; // Sekundy od splnění unlockCondition do aktivace. Výchozí: 10
  message?: MessageConfig;
}
