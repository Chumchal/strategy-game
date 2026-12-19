import type { ResourceKey, Age, PlayerAge, MessageConfig } from "@/core/types/game";

export type QuestObjective =
  | { type: "build"; buildingKey: string; minLevel: number; count: number }
  | { type: "have_resource"; resource: ResourceKey; amount: number }
  | { type: "pay_resource"; resource: ResourceKey; amount: number }
  | { type: "population"; cls: "otroci" | "plebejci" | "patricijove"; amount: number }
  | { type: "settlements"; age: Age; count: number };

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
