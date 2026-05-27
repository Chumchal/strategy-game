import { Wheat, TreePine, Mountain, Hammer, Coins, Crown, Flame } from "lucide-react";
import type { LucideProps } from "lucide-react";
import resourceProduction from "@/config/resourceProduction.json";
import { getEffectiveMultipliers, getSettlementFoodConsumption } from "@/features/buildings/utils/buildingUtils";
import type { ResourceKey, Settlement, Resources } from "@/core/types/game";

const RESOURCE_KEYS: ResourceKey[] = ["jidlo", "drevo", "kamen", "zelezo", "stribro", "zlato", "vliv"];

type IconComponent = React.ComponentType<LucideProps>;

const RESOURCE_META: Record<ResourceKey, { label: string; icon: IconComponent; color: string }> = {
  jidlo:   { label: "Jídlo",   icon: Wheat,    color: "text-emerald-400" },
  drevo:   { label: "Dřevo",   icon: TreePine, color: "text-amber-700"   },
  kamen:   { label: "Kámen",   icon: Mountain, color: "text-slate-400"   },
  zelezo:  { label: "Železo",  icon: Hammer,   color: "text-blue-400"    },
  stribro: { label: "Stříbro", icon: Coins,    color: "text-slate-300"   },
  zlato:   { label: "Zlato",   icon: Crown,    color: "text-roman-gold"  },
  vliv:    { label: "Vliv",    icon: Flame,    color: "text-purple-400"  },
};

export function InlineResourceBar({ resources, settlements, gameSpeed }: { resources: Resources; settlements: Settlement[]; gameSpeed: number }) {
  return (
    <div className="flex items-center gap-1">
      {RESOURCE_KEYS.map((key, i) => {
        const config = resourceProduction[key];
        const meta = RESOURCE_META[key];
        const Icon = meta.icon;

        let rate: number | null = null;
        if (config.autoGrow && config.baseRate !== null) {
          rate = settlements.reduce(
            (sum, s) => sum + config.baseRate! * (getEffectiveMultipliers(s)[key] ?? 1),
            0
          ) * gameSpeed;
          if (key === "jidlo") {
            const totalConsumption = settlements.reduce(
              (sum, s) => sum + getSettlementFoodConsumption(s.population),
              0
            ) * gameSpeed;
            rate -= totalConsumption;
          }
        }
        const rateColor = rate !== null && rate < 0 ? "text-red-400" : "text-green-400";
        const ratePrefix = rate !== null && rate >= 0 ? "+" : "";

        return (
          <div key={key} className="flex items-center">
            <div
              title={meta.label}
              className="flex items-center px-2.5 py-1 rounded min-w-13 gap-2"
            >
              <Icon size={18} strokeWidth={1.75} className={meta.color} />
              <div className="flex flex-col items-center">
                <span className="text-roman-gold font-bold text-sm leading-none">{Math.floor(resources[key])}</span>
                {rate !== null && (
                  <span className={`${rateColor} text-[9px] leading-none`}>{ratePrefix}{rate.toFixed(1)}/s</span>
                )}
              </div> 
            </div>
            {i < RESOURCE_KEYS.length - 1 && (
              <span className="text-roman-stone-dark/30 mx-1 text-xs">·</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
