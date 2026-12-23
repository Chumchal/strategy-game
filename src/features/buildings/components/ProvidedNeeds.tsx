import { getProvidedNeedLabels } from "@/features/satisfaction/utils/satisfactionUtils";

interface ProvidedNeedsProps {
  buildingKey: string;
  level: number;
  className?: string;
}

// Potřeby obyvatel, které budova na dané úrovni zajišťuje
export function ProvidedNeeds({ buildingKey, level, className = "text-xs" }: ProvidedNeedsProps) {
  return getProvidedNeedLabels(buildingKey, level).map((label) => (
    <p key={label} className={`text-green-400/80 ${className}`}>
      {label}
    </p>
  ));
}
