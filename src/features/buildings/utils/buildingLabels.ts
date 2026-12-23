import type { SettlementBuilding } from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { formatResourceAmounts } from "@/shared/utils/format";
import type { BuildingRequires, SettlementBuildingRequirement } from "../types";
import type { UpgradeStatus } from "./availabilityUtils";
import { getBuildingName, getDemolishRefund } from "./configUtils";
import { countMatchingBuildings } from "./requirementUtils";

// Požadavek na jinou budovu, např. "Dům ×2 (úr. 3+)"
export function formatBuildingRequirement(
  buildingKey: string,
  count: number,
  minLevel: number
): string {
  const countLabel = count > 1 ? ` ×${count}` : "";
  const levelLabel = minLevel > 1 ? ` (úr. ${minLevel}+)` : "";
  return `${getBuildingName(buildingKey)}${countLabel}${levelLabel}`;
}

interface BuildingPrerequisites {
  requires?: BuildingRequires;
  settlementRequires?: SettlementBuildingRequirement[];
}

/**
 * Vypíše budovy, které v sídle chybí pro stavbu nebo vylepšení.
 * @param {BuildingPrerequisites} prerequisites - Konfigurace budovy nebo její úrovně.
 * @param {SettlementBuilding[]} buildings - Budovy postavené v sídle.
 * @returns {string[]} - Popisky jako "Chybí: Dům ×2"; prázdné pole, když je vše splněno.
 */
export function getMissingRequirements(
  { requires = [], settlementRequires = [] }: BuildingPrerequisites,
  buildings: SettlementBuilding[]
): string[] {
  const missingBuildings = settlementRequires
    .map(({ buildingKey, minCount = 1, minLevel = 1 }) => ({
      buildingKey,
      minLevel,
      missing: minCount - countMatchingBuildings(buildings, buildingKey, minLevel),
    }))
    .filter(({ missing }) => missing > 0);

  // Budovu, kterou už uvádí přesnější podmínka s počtem a úrovní, nevypisujeme dvakrát
  const missingKeys = new Set(missingBuildings.map(({ buildingKey }) => buildingKey));
  const missingAlternatives = requires
    .map((item) => (Array.isArray(item) ? item : [item]))
    .filter((keys) => !keys.some((key) => countMatchingBuildings(buildings, key) > 0))
    .filter((keys) => keys.length > 1 || !missingKeys.has(keys[0]));

  return [
    ...missingAlternatives.map((keys) => keys.map(getBuildingName).join(" nebo ")),
    ...missingBuildings.map(({ buildingKey, missing, minLevel }) =>
      formatBuildingRequirement(buildingKey, missing, minLevel)
    ),
  ].map((label) => `Chybí: ${label}`);
}

export function getSlotsFullLabel(slotsUsed: number, maxSlots: number): string {
  return `Stavební sloty obsazeny (${slotsUsed}/${maxSlots})`;
}

// Popisek tlačítka demolice včetně vrácených surovin
export function getDemolishTitle(buildingKey: string, level: number): string {
  const refund = getResourceEntries(getDemolishRefund(buildingKey, level)).filter(
    ([, amount]) => amount > 0
  );
  if (refund.length === 0) return "Zbourat";
  return `Zbourat (vráceno: ${formatResourceAmounts(Object.fromEntries(refund))})`;
}

// Popisek tlačítka vylepšení: důvod nedostupnosti, jinak cena
export function getUpgradeTitle(
  status: UpgradeStatus,
  slotsUsed: number,
  maxSlots: number
): string {
  if (slotsUsed >= maxSlots) return getSlotsFullLabel(slotsUsed, maxSlots);
  if (!status.workersOk) return "Nedostatek volných pracovníků pro upgrade";
  return formatResourceAmounts(status.cost);
}
