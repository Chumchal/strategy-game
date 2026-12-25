import type { ResourceAmounts } from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { RESOURCE_LABELS } from "@/shared/constants/labels";

// Herní sekundy jako m:ss, např. 75 → "1:15"
export function formatCountdown(seconds: number): string {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

// Množství s jedním desetinným místem, např. "Stříbro: 2.4"
export function formatDecimalAmounts(amounts: ResourceAmounts): string {
  return getResourceEntries(amounts)
    .filter(([, amount]) => (amount ?? 0) > 0)
    .map(([key, amount]) => `${RESOURCE_LABELS[key]}: ${(amount ?? 0).toFixed(1)}`)
    .join(", ");
}
