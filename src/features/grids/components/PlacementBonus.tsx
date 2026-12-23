import { getChangeColor } from "@/features/satisfaction/components/satisfactionColors";
import { formatPercentChange } from "@/shared/utils/format";
import type { PlacementPreview } from "../utils/adjacencyUtils";
import { getPlacementLabel, hasPlacementEffect } from "../utils/placementLabels";

// Vliv sousedů při umístění budovy na vybranou buňku
export function PlacementBonus({ preview }: { preview: PlacementPreview }) {
  if (!hasPlacementEffect(preview)) return null;
  return (
    <p className={`text-xs ${getChangeColor(preview.total)}`} title={getPlacementLabel(preview)}>
      Sousedství: {formatPercentChange(preview.total)}
    </p>
  );
}
