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
        <div className="w-10 h-10 shrink-0 bg-roman-dark-lighter border border-roman-stone-dark/40 rounded overflow-hidden">
          <BuildingImage
            buildingKey={construction.buildingKey}
            level={1}
            alt={construction.buildingKey}
            width={40}
            height={40}
            className="w-full h-full object-cover"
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
