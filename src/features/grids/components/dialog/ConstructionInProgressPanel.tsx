import { getBuildingConfig } from "@/features/buildings/utils/buildingUtils";
import { BuildingImage } from "@/features/buildings/components/BuildingImage";
import { ConstructionProgress } from "@/features/construction/components/ConstructionProgress";
import type { Construction } from "@/core/types/game";

interface ConstructionInProgressPanelProps {
  construction: Construction;
}

export function ConstructionInProgressPanel({ construction }: ConstructionInProgressPanelProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <div className="bg-roman-dark-lighter border-roman-stone-dark/40 h-10 w-10 shrink-0 overflow-hidden rounded border">
          <BuildingImage
            buildingKey={construction.buildingKey}
            level={1}
            alt={construction.buildingKey}
            width={40}
            height={40}
            className="h-full w-full object-cover"
          />
        </div>
        <div>
          <p className="text-roman-stone/80 text-xs font-semibold">
            {getBuildingConfig(construction.buildingKey)?.name ?? construction.buildingKey}
          </p>
          <p className="text-roman-stone/50 text-xs">Probíhá výstavba</p>
        </div>
      </div>
      <ConstructionProgress construction={construction} label="Staví se" />
    </div>
  );
}
