import { formatPopulationShort } from "@/shared/utils/format";
import type { TechTreeNode } from "../types";
import { formatCost, formatLevelBonus } from "../utils/techTreeUtils";

// Bonusy, ceny a podmínky jednotlivých úrovní budovy
export function LevelsTable({ config }: { config: TechTreeNode["config"] }) {
  const hasPopBonus = config.levels.some((l) => l.populationBonus);
  const hasPlayerAge = config.levels.some((l) => l.minPlayerAge);

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr className="border-roman-stone-dark/30 border-b">
            <th className="text-roman-stone-dark w-8 py-1 text-left font-normal">Úr.</th>
            <th className="text-roman-stone-dark py-1 text-left font-normal">Bonus produkce</th>
            <th className="text-roman-stone-dark py-1 text-left font-normal">Cena stavby</th>
            {hasPopBonus && (
              <th className="text-roman-stone-dark py-1 text-left font-normal">Populace</th>
            )}
            {hasPlayerAge && (
              <th className="text-roman-stone-dark py-1 text-left font-normal">Min. věk hráče</th>
            )}
          </tr>
        </thead>
        <tbody>
          {config.levels.map((level) => (
            <tr key={level.level} className="border-roman-stone-dark/20 border-b align-top">
              <td className="text-roman-gold py-1.5 font-semibold">{level.level}</td>
              <td className="text-roman-stone/80 py-1.5 pr-2">
                {formatLevelBonus(level.multiplierBonus, config.affects)}
              </td>
              <td className="text-roman-stone/60 py-1.5 pr-2">{formatCost(level.cost)}</td>
              {hasPopBonus && (
                <td className="text-roman-stone/60 py-1.5">
                  {(level.populationBonus && formatPopulationShort(level.populationBonus, "+")) ||
                    "—"}
                </td>
              )}
              {hasPlayerAge && (
                <td className="text-roman-stone/60 py-1.5">{level.minPlayerAge ?? "—"}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
