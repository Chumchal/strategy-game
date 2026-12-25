import { getMilitaryEffectLabels } from "@/features/military/utils/armyUtils";
import { getProvidedNeedLabels } from "@/features/satisfaction/utils/satisfactionUtils";

interface ProvidedNeedsProps {
  buildingKey: string;
  level: number;
  className?: string;
}

// Potřeby obyvatel a vojenské účinky, které budova na dané úrovni zajišťuje
export function ProvidedNeeds({ buildingKey, level, className = "text-xs" }: ProvidedNeedsProps) {
  const labels = [
    ...getProvidedNeedLabels(buildingKey, level),
    ...getMilitaryEffectLabels(buildingKey, level),
  ];
  return labels.map((label) => (
    <p key={label} className={`text-green-400/80 ${className}`}>
      {label}
    </p>
  ));
}
