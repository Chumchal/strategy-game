import { ROADS } from "@/config/military";
import { getBuildingName } from "@/features/buildings/utils/configUtils";

// Zkrácení doby díky cestám, zobrazené za časem výpravy nebo přesunu
export function RoadNote({ reduction }: { reduction: number }) {
  const roads = getBuildingName(ROADS.buildingKey);
  if (reduction <= 0) {
    return (
      <span className="text-roman-stone/35 ml-1" title={`${roads} v sídle zkracují dobu cesty`}>
        (bez cest)
      </span>
    );
  }
  return (
    <span
      className="ml-1 text-green-400/80"
      title={`${roads} zkracují dobu o ${Math.round(reduction * 100)} % (nejvýš o ${Math.round(ROADS.maxReduction * 100)} %)`}
    >
      (−{Math.round(reduction * 100)} %)
    </span>
  );
}
