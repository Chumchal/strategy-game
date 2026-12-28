import { NEED_KEYS, NEEDS } from "@/config/satisfaction";
import type { NeedKey } from "@/config/satisfaction";
import { AGE_ORDER } from "@/core/types/game";
import type { Age, GameState, Population, PopulationClass, Settlement } from "@/core/types/game";
import { mapPopulation } from "@/core/utils/population";
import {
  getBuildingConfig,
  getBuildingName,
  getMaxBuildingLevel,
  getMaxPerSettlement,
} from "@/features/buildings/utils/configUtils";
import { getSettlementFoodConsumption } from "@/features/buildings/utils/productionUtils";
import { getArmyFoodConsumption } from "@/features/military/utils/armyUtils";
import { getSettlementProduction } from "@/features/resources/utils/resourceRateUtils";
import { getAgreementRate } from "@/features/trading/utils/tradeAgreementUtils";

// Stav potřeby v sídle; u jídla se capacity a demand nepoužívají
export interface NeedStatus {
  key: NeedKey;
  capacity: number;
  demand: number;
  fulfilment: number;
}

// Potřeby, které už v daném věku sídla lidé mají
function getActiveNeeds(age: Age): NeedKey[] {
  return NEED_KEYS.filter((key) => AGE_ORDER.indexOf(NEEDS[key].minAge) <= AGE_ORDER.indexOf(age));
}

// Dokud je zásoba, jedí všichni; potom rozhoduje, jakou část spotřeby pokryje produkce a nákup
export function getFoodFulfilment({
  resources,
  settlements,
  tradeAgreements = {},
}: Pick<GameState, "resources" | "settlements" | "tradeAgreements">): number {
  if (resources.jidlo > 0) return 1;
  const consumption = settlements.reduce(
    (sum, s) => sum + getSettlementFoodConsumption(s.population) + getArmyFoodConsumption(s),
    0
  );
  if (consumption === 0) return 1;
  const income =
    settlements.reduce((sum, s) => sum + getSettlementProduction(s, "jidlo"), 0) +
    getAgreementRate(tradeAgreements, "jidlo");
  return Math.min(1, Math.max(0, income / consumption));
}

/**
 * Vyhodnotí všechny potřeby, které obyvatelé sídla v jeho věku mají.
 * @param {Settlement} settlement - Sídlo, jehož budovy potřeby uspokojují.
 * @param {number} foodFulfilment - Splnění potřeby jídla 0–1, společné pro všechna sídla.
 * @returns {NeedStatus[]} - Stav potřeb v pořadí z konfigurace.
 */
export function getNeedStatuses(settlement: Settlement, foodFulfilment: number): NeedStatus[] {
  return getActiveNeeds(settlement.age).map((key) => {
    const { classes, capacityPerLevel } = NEEDS[key];
    const demand = classes.reduce((sum, cls) => sum + settlement.population[cls], 0);
    const capacity = settlement.buildings
      .filter((b) => !b.paused && !b.damaged)
      .reduce((sum, b) => sum + (capacityPerLevel[b.buildingKey] ?? 0) * b.level, 0);

    let fulfilment = demand === 0 ? 1 : Math.min(1, capacity / demand);
    if (key === "jidlo") fulfilment = foodFulfilment;
    if (key === "bezpeci") fulfilment = settlement.military.security / 100;
    return { key, capacity, demand, fulfilment };
  });
}

export function isClassNeed(key: NeedKey, cls: PopulationClass): boolean {
  return NEEDS[key].classes.includes(cls);
}

// Hodnoty 0–100, ke kterým spokojenost tříd směřuje; hlad nejde vyvážit jinými potřebami.
// Bonus (např. z oslav triumfu) se přičte až nakonec a může být i záporný.
export function getTargetSatisfaction(needs: NeedStatus[], bonus = 0): Population {
  return mapPopulation((cls) => {
    const classNeeds = needs.filter(({ key }) => isClassNeed(key, cls));
    const totalWeight = classNeeds.reduce((sum, { key }) => sum + NEEDS[key].weight, 0);
    const average =
      classNeeds.reduce((sum, { key, fulfilment }) => sum + NEEDS[key].weight * fulfilment, 0) /
      totalWeight;
    const food = classNeeds.find(({ key }) => key === "jidlo")?.fulfilment ?? 1;
    return Math.max(0, Math.min(100, 100 * Math.min(average, food) + bonus));
  });
}

// Rada, čím potřebu v daném věku sídla lépe uspokojit
export function getNeedAdvice(key: NeedKey, age: Age): string {
  if (key === "jidlo") return "Zvyš produkci jídla";
  if (key === "bezpeci") return "Posil vojsko a opevnění sídla";
  const names = Object.keys(NEEDS[key].capacityPerLevel)
    .filter((buildingKey) => {
      const config = getBuildingConfig(buildingKey);
      return config && getMaxBuildingLevel(config, age) > 0 && getMaxPerSettlement(config, age) > 0;
    })
    .map(getBuildingName);
  return `Pomůže: ${names.join(", ")}`;
}

// Co budova na dané úrovni zajišťuje, např. "Voda pro 60 lidí"
export function getProvidedNeedLabels(buildingKey: string, level: number): string[] {
  return NEED_KEYS.flatMap((key) => {
    const capacity = NEEDS[key].capacityPerLevel[buildingKey];
    return capacity ? [`${NEEDS[key].label} pro ${capacity * level} lidí`] : [];
  });
}
