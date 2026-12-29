import { EXPEDITION, EXPEDITIONS } from "@/config/military";
import { AGE_ORDER, UNIT_KEYS } from "@/core/types/game";
import type {
  Army,
  Expedition,
  ExpeditionId,
  Legate,
  Population,
  ResourceAmounts,
  Settlement,
} from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { getBuildingName } from "@/features/buildings/utils/configUtils";
import {
  countArmy,
  getDetachmentStrength,
  getHomeArmy,
  getMilitaryEffects,
  mapArmy,
} from "./armyUtils";
import { getLeadingLegate, getLegateAttackBonus } from "./legateBonusUtils";
import { getRoadReduction } from "./roadUtils";
import { getLossRate } from "./threatUtils";
import type { Rng } from "./threatUtils";

export const EXPEDITION_IDS = Object.keys(EXPEDITIONS) as ExpeditionId[];

// Výpravy, které sídlo ve svém věku zná (i když je zrovna nemůže vyslat)
export function getKnownExpeditions(settlement: Settlement): ExpeditionId[] {
  const ageIdx = AGE_ORDER.indexOf(settlement.age);
  return EXPEDITION_IDS.filter((id) => AGE_ORDER.indexOf(EXPEDITIONS[id].minAge) <= ageIdx);
}

// Důvod, proč výpravu teď nelze vyslat, jinak null
export function getExpeditionBlocker(settlement: Settlement, id: ExpeditionId): string | null {
  const config = EXPEDITIONS[id];
  if (AGE_ORDER.indexOf(settlement.age) < AGE_ORDER.indexOf(config.minAge)) {
    return `Od věku ${config.minAge}`;
  }
  const required = config.requiresBuilding;
  if (required && !settlement.buildings.some((b) => b.buildingKey === required)) {
    return `Vyžaduje: ${getBuildingName(required)}`;
  }
  if (settlement.military.expedition || settlement.military.mission) {
    return "Oddíl už je na výpravě";
  }
  if ((settlement.military.expeditionCooldowns[id] ?? 0) > 0) return "Okolí se ještě vzpamatovává";
  return null;
}

// Jednotky, které lze vyslat: doma a ve službě
export function getAvailableForExpedition(settlement: Settlement): Army {
  return getHomeArmy(settlement);
}

// Délka výpravy; převaha jezdců ji zkracuje
// Doba výpravy: zkracují ji jezdci v oddílu a cesty v sídle
export function getExpeditionDuration(
  settlement: Settlement,
  id: ExpeditionId,
  units: Army
): number {
  const total = countArmy(units);
  const isCavalry = total > 0 && units.jezdci / total >= EXPEDITION.cavalryShare;
  const cavalry = isCavalry ? EXPEDITION.cavalryDurationMultiplier : 1;
  return Math.round(EXPEDITIONS[id].duration * cavalry * (1 - getRoadReduction(settlement)));
}

// Síla oddílu ze sídla; s legátem, který ho vede, je vyšší
export function getUnitsStrength(
  settlement: Settlement,
  units: Army,
  leader: Legate | null = null
): number {
  const strength = getDetachmentStrength(units, getMilitaryEffects(settlement));
  return strength * (1 + getLegateAttackBonus(leader).strength);
}

export interface ExpeditionResult {
  success: boolean;
  strength: number;
  difficulty: number;
  losses: Army;
  reward: ResourceAmounts;
  population: Partial<Population>;
}

/**
 * Vyhodnotí návrat oddílu z výpravy podle poměru jeho síly a náhodně kolísající obtížnosti.
 * @param {Settlement} settlement - Sídlo, ze kterého oddíl vyšel; určuje bonusy jednotek.
 * @param {Expedition} expedition - Dokončená výprava.
 * @param {Rng} rng - Zdroj náhody.
 * @returns {ExpeditionResult} - Úspěch, padlí a odměna; stav hry nemění.
 */
export function resolveExpedition(
  settlement: Settlement,
  expedition: Expedition,
  rng: Rng
): ExpeditionResult {
  const config = EXPEDITIONS[expedition.id];
  const effects = getMilitaryEffects(settlement);
  const leader = getLeadingLegate(settlement, "expedition");
  const strength = getUnitsStrength(settlement, expedition.units, leader);
  const [min, max] = EXPEDITION.randomness;
  const difficulty = Math.round(config.difficulty * (min + (max - min) * rng()));
  const ratio = strength / difficulty;
  const success = ratio >= 1;
  const lossReduction = effects.lossReduction + getLegateAttackBonus(leader).lossReduction;
  const lossRate = getLossRate(success, ratio, rng) * (1 - lossReduction);
  const losses = mapArmy((unit) => Math.round(expedition.units[unit] * lossRate));

  if (!success) return { success, strength, difficulty, losses, reward: {}, population: {} };

  const reward: ResourceAmounts = { ...config.reward };
  if (config.randomReward?.length) {
    const bonus = config.randomReward[Math.floor(rng() * config.randomReward.length)];
    for (const [key, amount] of getResourceEntries(bonus)) {
      reward[key] = (reward[key] ?? 0) + (amount ?? 0);
    }
  }
  return { success, strength, difficulty, losses, reward, population: config.population ?? {} };
}

// Oddíl k vyslání: požadované počty omezené dostupnými jednotkami
export function clampDetachment(requested: Partial<Army>, available: Army): Army {
  return mapArmy((unit) =>
    Math.max(0, Math.min(Math.floor(requested[unit] ?? 0), available[unit]))
  );
}

export function hasUnits(army: Army): boolean {
  return UNIT_KEYS.some((unit) => army[unit] > 0);
}
