import type { ResourceAmounts } from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import { RESOURCE_ICONS } from "@/shared/ui/resourceIcons";

// Množství surovin s ikonami; prázdný seznam nahradí textem empty
export function ResourceAmountList({
  amounts,
  empty = "nic",
}: {
  amounts: ResourceAmounts;
  empty?: string;
}) {
  const entries = getResourceEntries(amounts).filter(([, v]) => v > 0);
  if (entries.length === 0) return <span className="text-roman-stone/50">{empty}</span>;
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {entries.map(([key, amount]) => {
        const Icon = RESOURCE_ICONS[key];
        return (
          <span key={key} title={RESOURCE_LABELS[key]} className="inline-flex items-center gap-1">
            <Icon size={14} />
            <span className="text-roman-gold">{amount}</span>
          </span>
        );
      })}
    </span>
  );
}
