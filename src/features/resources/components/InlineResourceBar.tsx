import { RESOURCE_KEYS } from "@/core/types/game";
import type { GameState, ResourceKey } from "@/core/types/game";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import { RESOURCE_ICONS } from "@/shared/ui/resourceIcons";
import { getDisplayedRate } from "../utils/resourceRateUtils";

interface ResourceItemProps {
  resourceKey: ResourceKey;
  amount: number;
  rate: number | null;
}

function ResourceItem({ resourceKey, amount, rate }: ResourceItemProps) {
  const Icon = RESOURCE_ICONS[resourceKey];

  return (
    <div
      title={RESOURCE_LABELS[resourceKey]}
      className="flex min-w-13 items-center gap-2 rounded px-2.5 py-1"
    >
      <Icon size={22} />
      <div className="flex flex-col items-center">
        <span className="text-roman-gold text-sm leading-none font-bold">{Math.floor(amount)}</span>
        {rate !== null && (
          <span
            className={`text-[9px] leading-none ${rate < 0 ? "text-red-400" : "text-green-400"}`}
          >
            {rate >= 0 ? "+" : ""}
            {rate.toFixed(1)}/s
          </span>
        )}
      </div>
    </div>
  );
}

interface InlineResourceBarProps {
  gameState: GameState;
  gameSpeed: number;
}

export function InlineResourceBar({ gameState, gameSpeed }: InlineResourceBarProps) {
  return (
    <div className="flex items-center gap-1">
      {RESOURCE_KEYS.map((key, i) => (
        <div key={key} className="flex items-center">
          <ResourceItem
            resourceKey={key}
            amount={gameState.resources[key]}
            rate={getDisplayedRate(gameState, key, gameSpeed)}
          />
          {i < RESOURCE_KEYS.length - 1 && (
            <span className="text-roman-stone-dark/30 mx-1 text-xs">·</span>
          )}
        </div>
      ))}
    </div>
  );
}
