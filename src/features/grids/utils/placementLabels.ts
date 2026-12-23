import { getBuildingName } from "@/features/buildings/utils/configUtils";
import { formatPercentChange } from "@/shared/utils/format";
import type { NeighborEffect, PlacementPreview } from "./adjacencyUtils";

// Vliv sousedů po jednotlivých budovách, např. "Studna +10 %, Lom −10 %"
export function formatNeighborEffects(effects: NeighborEffect[]): string {
  return effects
    .map(
      ({ buildingKey, effect }) => `${getBuildingName(buildingKey)} ${formatPercentChange(effect)}`
    )
    .join(", ");
}

export function hasPlacementEffect({ own, neighbors }: PlacementPreview): boolean {
  return own !== 0 || neighbors.length > 0;
}

// Rozpis toho, co umístění přinese budově samotné a jejím sousedům
export function getPlacementLabel({ own, neighbors }: PlacementPreview): string {
  return [
    own !== 0 && `Bonus této budovy: ${formatPercentChange(own)}`,
    neighbors.length > 0 && `Sousedé: ${formatNeighborEffects(neighbors)}`,
  ]
    .filter(Boolean)
    .join("\n");
}
