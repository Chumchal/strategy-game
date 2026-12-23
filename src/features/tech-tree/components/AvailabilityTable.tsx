import { AGE_ORDER } from "@/core/types/game";
import { getValueForAge } from "@/features/buildings/utils/buildingUtils";
import type { TechTreeNode } from "../types";

// Maximální počet a úroveň budovy podle věku sídla
export function AvailabilityTable({ config }: { config: TechTreeNode["config"] }) {
  const ages = AGE_ORDER.slice(AGE_ORDER.indexOf(config.minAge));

  return (
    <table className="w-full border-collapse text-xs">
      <thead>
        <tr className="border-roman-stone-dark/30 border-b">
          <th className="text-roman-stone-dark py-1 text-left font-normal">Věk</th>
          <th className="text-roman-stone-dark py-1 text-center font-normal">Max. počet</th>
          <th className="text-roman-stone-dark py-1 text-center font-normal">Max. úroveň</th>
        </tr>
      </thead>
      <tbody>
        {ages.map((age) => {
          const maxCount = getValueForAge(config.maxPerSettlementByAge, age);
          const maxLevel = getValueForAge(config.maxLevelByAge, age);
          if (maxCount === undefined && maxLevel === undefined) return null;
          return (
            <tr key={age} className="border-roman-stone-dark/20 border-b">
              <td className="text-roman-stone/80 py-1">{age}</td>
              <td className="text-roman-stone/70 py-1 text-center">{maxCount ?? "—"}</td>
              <td className="text-roman-stone/70 py-1 text-center">{maxLevel ?? "—"}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
