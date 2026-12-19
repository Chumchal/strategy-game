import resourceProduction from "@/config/resourceProduction.json";
import { getEffectiveMultipliers, getSettlementFoodConsumption } from "@/features/buildings/utils/buildingUtils";
import { getDebtInfluenceDrain } from "@/features/trading";
import { TRADING_CONFIG, BASIC_TRADE_KEYS } from "@/features/trading/config/tradingConfig";
import type { ResourceKey, Settlement, Resources } from "@/core/types/game";
import {
  FoodIcon, WoodIcon, StoneIcon, IronIcon, SilverIcon, GoldIcon, InfluenceIcon,
} from "@/shared/ui/ResourceIcons";

const RESOURCE_KEYS: ResourceKey[] = ["jidlo", "drevo", "kamen", "zelezo", "stribro", "zlato", "vliv"];

type IconComponent = React.ComponentType<{ size?: number; className?: string }>;

const RESOURCE_META: Record<ResourceKey, { label: string; icon: IconComponent }> = {
  jidlo:   { label: "Jídlo",   icon: FoodIcon      },
  drevo:   { label: "Dřevo",   icon: WoodIcon      },
  kamen:   { label: "Kámen",   icon: StoneIcon     },
  zelezo:  { label: "Železo",  icon: IronIcon      },
  stribro: { label: "Stříbro", icon: SilverIcon    },
  zlato:   { label: "Zlato",   icon: GoldIcon      },
  vliv:    { label: "Vliv",    icon: InfluenceIcon },
};

export function InlineResourceBar({ resources, settlements, gameSpeed, debt = 0, tradeAgreements }: { resources: Resources; settlements: Settlement[]; gameSpeed: number; debt?: number; tradeAgreements?: Partial<Record<ResourceKey, number>> }) {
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
          if (key === "vliv") {
            rate -= getDebtInfluenceDrain(debt) * gameSpeed;
          }
        }

        // Auto-trade vliv na zobrazení sazby
        if (tradeAgreements) {
          if ((BASIC_TRADE_KEYS as readonly string[]).includes(key)) {
            const agreement = tradeAgreements[key];
            if (agreement) {
              rate = (rate ?? 0) + agreement * gameSpeed;
            }
          } else if (key === "stribro") {
            let silverAutoRate = 0;
            for (const [res, resRate] of Object.entries(tradeAgreements)) {
              if (!resRate) continue;
              const tradeConf = TRADING_CONFIG.basicTrades[res as keyof typeof TRADING_CONFIG.basicTrades];
              if (!tradeConf) continue;
              if (resRate < 0) {
                silverAutoRate += Math.abs(resRate) / tradeConf.sell;
              } else {
                silverAutoRate -= resRate / tradeConf.buy;
              }
            }
            if (silverAutoRate !== 0) rate = (rate ?? 0) + silverAutoRate * gameSpeed;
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
              <Icon size={22} />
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
