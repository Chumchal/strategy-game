import { CITY_FOCUS, CITY_FOCUSES } from "@/config/cityFocus";
import type { ResourceKey, Settlement } from "@/core/types/game";

// Smí importovat jen konfiguraci: závisí na něm výpočet produkce

// Zaměření platí, jen když má sídlo nepozastavenou a nepoškozenou radnici
export function hasTownHall({ buildings }: Pick<Settlement, "buildings">): boolean {
  return buildings.some((b) => b.buildingKey === CITY_FOCUS.buildingKey && !b.paused && !b.damaged);
}

// Změna produkce suroviny ze zaměření města a dočasných účinků (0.25 = +25 %), nejméně −1
export function getCityProductionBonus(settlement: Settlement, resource: ResourceKey): number {
  const { focus, effects = [] } = settlement;
  const fromFocus =
    focus && hasTownHall(settlement) ? (CITY_FOCUSES[focus.id].production[resource] ?? 0) : 0;
  const fromEffects = effects.reduce(
    (sum, { production }) => sum + (production?.[resource] ?? 0),
    0
  );
  return Math.max(-1, fromFocus + fromEffects);
}

// Body k cílové spokojenosti z dočasných účinků
export function getEffectsSatisfactionBonus({ effects = [] }: Settlement): number {
  return effects.reduce((sum, { satisfaction = 0 }) => sum + satisfaction, 0);
}
