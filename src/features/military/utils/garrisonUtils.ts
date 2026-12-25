import { TRAVEL } from "@/config/map";
import { GARRISON } from "@/config/military";
import type { Garrison, MapState, Settlement } from "@/core/types/game";
import { getSettlementRoute } from "@/features/map/utils/travelUtils";
import { getRouteReduction } from "./roadUtils";

// Herní sekundy cesty posádky podle polohy sídel na mapě; budovy cest v obou sídlech ji zkracují
export function getGarrisonTravelTime(
  from: Settlement,
  to: Settlement,
  map: MapState | undefined
): number {
  const seconds = (map && getSettlementRoute(map, from.id, to.id)?.seconds) ?? TRAVEL.minSeconds;
  return Math.round(seconds * (1 - getRouteReduction(from, to)));
}

// Kolik posádek může sídlo mít naráz venku podle svého věku
export function getMaxGarrisons(settlement: Settlement): number {
  return GARRISON.maxByAge[settlement.age] ?? 0;
}

// Posádky sídla bez posil na cestě; jen ty se počítají do limitu
export function getMainGarrisons(settlement: Settlement): Garrison[] {
  return settlement.military.garrisons.filter((g) => !g.reinforces);
}

// Posily, které míří k dané posádce
export function getReinforcements(settlement: Settlement, garrisonId: string): Garrison[] {
  return settlement.military.garrisons.filter((g) => g.reinforces === garrisonId);
}

// Sídla, kam lze posádku vyslat: jiná sídla, ve kterých tohle sídlo posádku ještě nemá
export function getGarrisonTargets(
  settlement: Settlement,
  settlements: Settlement[]
): Settlement[] {
  const used = new Set(settlement.military.garrisons.map((g) => g.hostId));
  return settlements.filter((s) => s.id !== settlement.id && !used.has(s.id));
}

// Důvod, proč ze sídla teď nelze vyslat další posádku, jinak null
export function getGarrisonBlocker(
  settlement: Settlement,
  settlements: Settlement[]
): string | null {
  if (settlements.length < 2) return "Založ další sídlo, které by posádka chránila";
  const max = getMaxGarrisons(settlement);
  if (max === 0) return "Sídlo je příliš malé, aby vysílalo posádky";
  if (getMainGarrisons(settlement).length >= max) {
    return `Dosažen počet posádek pro věk ${settlement.age} (${max})`;
  }
  if (getGarrisonTargets(settlement, settlements).length === 0) {
    return "Posádka už stojí ve všech ostatních sídlech";
  }
  return null;
}
